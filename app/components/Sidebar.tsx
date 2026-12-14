import { useState, type FC } from "react";
import { motion } from "motion/react";
import type { ChatSessionSummary } from "../types/chat";
import { Skeleton } from "./Skeleton";
import { Button } from "./ui/button";
import { SearchInput } from "./ui/search-input";
import { Plus } from "lucide-react";

interface SidebarProps {
  onNewChat: () => void;
  sessions: ChatSessionSummary[];
  loading?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
}

/** Left panel with new chat and saved sessions. */
const Sidebar: FC<SidebarProps> = ({
  onNewChat,
  sessions,
  loading = false,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  currentSessionId,
  onSelectSession,
}) => {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = term
    ? sessions.filter((sess) => (sess.title || "Untitled Chat").toLowerCase().includes(term))
    : sessions;

  return (
    <motion.aside
      initial={{ width: 0, opacity: 0, x: -24 }}
      animate={{ width: "min(20rem, 85vw)", opacity: 1, x: 0 }}
      exit={{ width: 0, opacity: 0, x: -24 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0 h-full overflow-hidden shadow-sm"
    >
      <div className="w-[min(20rem,85vw)] p-5 flex flex-col gap-6 h-full overflow-hidden">
        <SearchInput value={query} onValueChange={setQuery} placeholder="Search chats" aria-label="Search chats" />

        <Button onClick={onNewChat} className="w-full">
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </Button>

        <div className="flex flex-col min-h-0 flex-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center justify-between">
            <span>Chat History</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-gray-200 dark:bg-gray-800 font-bold">
              {term ? `${visible.length}/${sessions.length}` : sessions.length}
            </span>
          </h2>
          {loading ? (
            <div role="status" aria-label="Loading chats" className="space-y-1.5">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="p-2 rounded-lg border border-gray-200 dark:border-gray-800 space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2 w-1/4" />
                </div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-[11px] text-gray-400 italic py-2">
              No saved conversations yet.
            </p>
          ) : visible.length === 0 ? (
            <p className="text-[11px] text-gray-400 italic py-2">No chats match "{query.trim()}".</p>
          ) : (
            <div className="space-y-1.5 flex-1 min-h-0 overflow-y-auto pr-1">
              {visible.map((sess) => {
                const isActive = sess.id === currentSessionId;
                return (
                  <button
                    key={sess.id}
                    onClick={() => onSelectSession(sess.id)}
                    className={`w-full text-left p-2 rounded-lg text-xs transition cursor-pointer border flex flex-col gap-1 ${isActive
                      ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-600 text-indigo-900 dark:text-indigo-200"
                      : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 text-gray-700 dark:text-gray-300"
                      }`}
                  >
                    <span className="font-medium truncate w-full">
                      {sess.title || "Untitled Chat"}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(sess.updatedAt).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </button>
                );
              })}
              {hasMore && !term && (
                <button
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  className="w-full py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-60 cursor-pointer"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </motion.aside>
  );
};

export default Sidebar;
