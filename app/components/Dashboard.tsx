import { useState, useEffect, useRef, useMemo, type FC } from "react";
import { AnimatePresence } from "motion/react";
import { Link, useNavigate } from "react-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import type { Message, RetrievedPassage, SystemHealth, ChatSessionSummary } from "../types/chat";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";
import CitationDrawer from "../components/CitationDrawer";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Menu } from "lucide-react";
import { Button, buttonVariants } from "./ui/button";
import { cn } from "../lib/utils";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";
// Sessions are loaded this many at a time (the API caps one request at 200).
const PAGE_SIZE = 50;

/** Main chat screen: owns messages, sessions, documents and health state, and streams answers over SSE. */
const Dashboard: FC<{ projectId: string; initialSessionId?: string }> = ({ projectId, initialSessionId }) => {
  const { token } = useAuth();
  const [sessionId, setSessionId] = useState<string>(() => initialSessionId ?? crypto.randomUUID());
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const openAuth = () => navigate("/sign-in");
  const [selectedPassages, setSelectedPassages] = useState<RetrievedPassage[] | null>(null);
  const [health, setHealth] = useState<SystemHealth>({
    apiStatus: "checking",
    aiStatus: "checking",
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();
  // The sidebar's chats, newest first, fetched a page at a time and cached per project.
  const sessionsQuery = useInfiniteQuery({
    queryKey: ["sessions", token, projectId],
    queryFn: async ({ pageParam }): Promise<ChatSessionSummary[]> => {
      const res = await fetch(
        `${API_BASE}/chat/sessions?projectId=${projectId}&limit=${PAGE_SIZE}&offset=${pageParam}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) throw new Error("Failed to load chats.");
      return res.json();
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.reduce((n, page) => n + page.length, 0) : undefined,
    enabled: !!token,
  });
  const sessions = useMemo(() => {
    // A chat created while paging shifts the offsets, so drop repeats.
    const seen = new Set<string>();
    return (sessionsQuery.data?.pages.flat() ?? []).filter((sess) => !seen.has(sess.id) && seen.add(sess.id));
  }, [sessionsQuery.data]);
  const sessionsLoading = !!token && sessionsQuery.isPending;
  const hasMore = sessionsQuery.hasNextPage;
  const loadingMore = sessionsQuery.isFetchingNextPage;
  const loadMoreSessions = () => {
    if (hasMore && !loadingMore) sessionsQuery.fetchNextPage();
  };
  /** Refreshes the sidebar (after a new message); pages already loaded are refetched. */
  const loadSessions = () => queryClient.invalidateQueries({ queryKey: ["sessions", token, projectId] });

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch(`${API_BASE}/health`);
        if (res.ok) {
          const data = await res.json();
          const aiUp = data.info?.["ai-service"]?.status === "up";
          const apiUp = data.info?.api?.status === "up";
          setHealth({
            apiStatus: apiUp ? "online" : "offline",
            aiStatus: aiUp ? "online" : "offline",
            uptime: data.info?.api?.uptime,
          });
        } else {
          setHealth({ apiStatus: "offline", aiStatus: "offline" });
        }
      } catch {
        setHealth({ apiStatus: "offline", aiStatus: "offline" });
      }
    }
    checkHealth();
  }, []);

  // The sidebar would cover the whole screen on a phone, so start with it closed there.
  useEffect(() => {
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /** Opens a saved session and loads its messages. */
  const handleSelectSession = async (sessId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/chat/sessions/${sessId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSessionId(sessId);
        if (data && Array.isArray(data.messages)) {
          setMessages(
            data.messages.map((m: any, idx: number) => ({
              id: `${sessId}_${idx}`,
              sender: m.sender,
              text: m.text,
              citations: m.citations,
              timestamp: m.timestamp
                ? new Date(m.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
                : "Just now",
            }))
          );
        }
      }
    } catch {
      // Non-critical: the chat stays usable if this request fails.
    }
  };

  /** Starts an empty conversation under a fresh session id. */
  const handleNewChat = () => {
    setSessionId(crypto.randomUUID());
    setMessages([]);
    setSelectedPassages(null);
  };

  /** Sends a question and streams the answer into a placeholder assistant message. Prompts for sign-in when there is no token. */
  const handleSendMessage = async (text: string) => {
    if (!token) {
      openAuth();
      return;
    }

    const userTimestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: userTimestamp,
    };

    const assistantId = (Date.now() + 1).toString();
    const assistantPlaceholder: Message = {
      id: assistantId,
      sender: "assistant",
      text: "",
      citations: [],
      passages: [],
      timestamp: userTimestamp,
    };

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/chat/ask/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: text, projectId, top_k: 3, sessionId }),
      });

      if (!response.ok || !response.body) {
        if (response.status === 401) {
          openAuth();
          throw new Error("Authentication required or expired.");
        }
        throw new Error(`HTTP error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";
      let streamError: string | null = null;
      let citationsList: string[] = [];
      let passagesList: RetrievedPassage[] = [];
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const event of events) {
          const trimmed = event.trim();
          if (!trimmed.startsWith("data:")) continue;

          const dataStr = trimmed.replace(/^data:\s*/, "");
          if (dataStr === "[DONE]") continue;

          try {
            const parsed = JSON.parse(dataStr);

            if (parsed.type === "meta") {
              citationsList = parsed.citations ?? [];
              passagesList = parsed.retrieved_passages ?? [];
            } else if (parsed.type === "token") {
              accumulatedText += parsed.token;
            } else if (parsed.type === "error") {
              streamError = parsed.message ?? "The AI model did not answer.";
            }

            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantId
                  ? {
                    ...msg,
                    text: accumulatedText,
                    citations: citationsList,
                    passages: passagesList,
                  }
                  : msg
              )
            );
          } catch {
            // A network chunk can end mid-event; skip the incomplete JSON.
          }
        }
      }

      // No text and no error event means the stream was cut (for example the model timed out): never leave an empty bubble.
      if (!accumulatedText) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, text: streamError ?? "No answer came back. Please try again." }
              : msg
          )
        );
      }

      loadSessions();
    } catch (err) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? {
              ...msg,
              text: `Error: ${(err as Error).message}. Please try again.`,
            }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-dvh bg-white dark:bg-gray-950 font-mono antialiased text-gray-900 dark:text-gray-100">
      <Header
        fluid
        leading={
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <Menu className="w-5 h-5" />
          </Button>
        }
      >
        <Link to={`/projects/${projectId}`} aria-label="Back to project" title="Back to project" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "max-md:size-9 max-md:px-0")}>
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden md:inline">Project</span>
        </Link>
      </Header>

      <div className="flex flex-1 overflow-hidden p-2 gap-2 bg-gray-100/70 dark:bg-black">
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <Sidebar
              onNewChat={handleNewChat}
              sessions={sessions}
              loading={sessionsLoading}
              hasMore={hasMore}
              loadingMore={loadingMore}
              onLoadMore={loadMoreSessions}
              currentSessionId={sessionId}
              onSelectSession={handleSelectSession}
            />
          )}
        </AnimatePresence>

        <main className="flex-1 flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 overflow-hidden shadow-sm">
          {/* Messages live in their own inset container with its own scrollbar; the input sits below it. */}
          <div className="flex-1 min-h-0 w-full px-3 sm:px-4 pt-3 sm:pt-4">
            <div className="h-full overflow-y-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 shadow-inner p-3 sm:p-4 space-y-3">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  waiting={isLoading && message.id === messages[messages.length - 1]?.id && message.text === ""}
                  onViewPassages={(passages) => setSelectedPassages(passages)}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </main>

        {selectedPassages && (
          <CitationDrawer
            passages={selectedPassages}
            onClose={() => setSelectedPassages(null)}
          />
        )}
      </div>

    </div>
  );
};

export default Dashboard;
