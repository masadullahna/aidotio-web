import { useState, useEffect, useRef, useCallback, type FC } from "react";
import { AnimatePresence } from "motion/react";
import type { Message, RetrievedPassage, SystemHealth, ChatSessionSummary } from "../types/chat";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";
import CitationDrawer from "../components/CitationDrawer";
import AuthModal from "../components/AuthModal";
import UploadModal from "../components/UploadModal";
import ProfileModal from "../components/ProfileModal";
import { useAuth } from "../context/AuthContext";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";

/** Main chat screen: owns messages, sessions, documents and health state, and streams answers over SSE. */
const Dashboard: FC = () => {
  const { user, token } = useAuth();
  const [sessionId, setSessionId] = useState<string>(() => crypto.randomUUID());
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "assistant",
      text: "Hello! I am your AIdotIO RAG Assistant. Ask any question from your indexed documents with real-time streaming and exact source citations.",
      timestamp: "Just now",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isIndexing, setIsIndexing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [indexedFiles, setIndexedFiles] = useState<string[]>([
    "nestjs_controllers.md",
    "nestjs_providers.md",
  ]);
  const [selectedPassages, setSelectedPassages] = useState<RetrievedPassage[] | null>(null);
  const [health, setHealth] = useState<SystemHealth>({
    apiStatus: "checking",
    aiStatus: "checking",
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /** Loads the signed-in user's saved sessions for the sidebar. */
  const loadSessions = useCallback(async () => {
    if (!token) {
      setSessions([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/chat/sessions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch {
      // Non-critical: the chat stays usable if this request fails.
    }
  }, [token]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const loadDocuments = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/chat/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.documents)) {
          setIndexedFiles(data.documents.map((d: any) => d.filename));
        }
      }
    } catch {
      // Non-critical: the chat stays usable if this request fails.
    }
  }, [token]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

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
    setMessages([
      {
        id: Date.now().toString(),
        sender: "assistant",
        text: "Started a new conversation session. What technical question can I answer for you?",
        timestamp: "Just now",
      },
    ]);
    setSelectedPassages(null);
  };

  /** Sends a question and streams the answer into a placeholder assistant message. Prompts for sign-in when there is no token. */
  const handleSendMessage = async (text: string) => {
    if (!token) {
      setIsAuthOpen(true);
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
        body: JSON.stringify({ question: text, top_k: 3, sessionId }),
      });

      if (!response.ok || !response.body) {
        if (response.status === 401) {
          setIsAuthOpen(true);
          throw new Error("Authentication required or expired.");
        }
        throw new Error(`HTTP error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";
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

  /** Deletes an indexed document after confirmation. */
  const handleDeleteDocument = async (filename: string) => {
    if (!token) {
      setIsAuthOpen(true);
      return;
    }
    if (!confirm(`Delete "${filename}" from knowledge base?`)) return;
    try {
      const res = await fetch(
        `${API_BASE}/chat/documents/${encodeURIComponent(filename)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.ok) {
        setIndexedFiles((prev) => prev.filter((f) => f !== filename));
      } else {
        alert("Failed to delete document.");
      }
    } catch {
      alert("Error contacting server to delete document.");
    }
  };

  /** Asks the API to rebuild the vector index from the documents directory. */
  const handleReindex = async () => {
    if (!token) {
      setIsAuthOpen(true);
      return;
    }
    setIsIndexing(true);
    try {
      const res = await fetch(`${API_BASE}/chat/index`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        alert(`Indexing succeeded! ${data.indexed_chunks} chunks indexed into ChromaDB.`);
      } else {
        alert("Failed to trigger re-indexing.");
      }
    } catch {
      alert("Error contacting server for indexing.");
    } finally {
      setIsIndexing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-950 font-mono antialiased text-gray-900 dark:text-gray-100">
      <Header
        health={health}
        isIndexing={isIndexing}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onReindex={handleReindex}
        onOpenUpload={() => {
          if (!token) {
            setIsAuthOpen(true);
          } else {
            setIsUploadOpen(true);
          }
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <div className="flex flex-1 overflow-hidden p-2 gap-2 bg-gray-100/70 dark:bg-black">
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <Sidebar
              onSelectPrompt={(prompt) => handleSendMessage(prompt)}
              onNewChat={handleNewChat}
              sessions={sessions}
              currentSessionId={sessionId}
              onSelectSession={handleSelectSession}
              indexedFiles={indexedFiles}
              onDeleteDocument={handleDeleteDocument}
            />
          )}
        </AnimatePresence>

        <main className="flex-1 flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 overflow-hidden shadow-sm">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onViewPassages={(passages) => setSelectedPassages(passages)}
              />
            ))}
            {isLoading && messages[messages.length - 1]?.text === "" && (
              <div className="flex items-center gap-2 text-xs text-gray-400 italic animate-pulse">
                <span>Generating grounded answer with source citations...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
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

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={(filename, chunks) => {
          setIndexedFiles((prev) =>
            prev.includes(filename) ? prev : [...prev, filename]
          );
          alert(`Uploaded and indexed "${filename}" (${chunks} chunks).`);
        }}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </div>
  );
};

export default Dashboard;
