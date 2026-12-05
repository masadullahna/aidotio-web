import type { FC } from "react";
import { motion } from "motion/react";
import type { ChatSessionSummary } from "../types/chat";

interface SidebarProps {
  onSelectPrompt: (prompt: string) => void;
  onNewChat: () => void;
  sessions: ChatSessionSummary[];
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  indexedFiles: string[];
  onDeleteDocument?: (filename: string) => void;
}

const SAMPLE_PROMPTS = [
  "How do I create a basic controller in NestJS?",
  "How does Dependency Injection work in NestJS?",
  "How do I access the request object in a controller?",
  "How to bake a chocolate cake? (Refusal test)",
];

/** Left panel with new chat, saved sessions, indexed documents and suggested prompts. */
const Sidebar: FC<SidebarProps> = ({
  onSelectPrompt,
  onNewChat,
  sessions,
  currentSessionId,
  onSelectSession,
  indexedFiles,
  onDeleteDocument,
}) => {
  return (
    <motion.aside
      initial={{ width: 0, opacity: 0, x: -24 }}
      animate={{ width: 320, opacity: 1, x: 0 }}
      exit={{ width: 0, opacity: 0, x: -24 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0 h-full overflow-hidden shadow-sm"
    >
      <div className="w-80 p-5 flex flex-col gap-6 h-full overflow-y-auto">
        <button
          onClick={onNewChat}
          className="w-full btn-primary"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>New Chat</span>
        </button>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center justify-between">
            <span>Chat History</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-gray-200 dark:bg-gray-800 font-bold">
              {sessions.length}
            </span>
          </h2>
          {sessions.length === 0 ? (
            <p className="text-[11px] text-gray-400 italic py-2">
              No saved conversations yet.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {sessions.map((sess) => {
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
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
            Indexed Documents
          </h2>
          <div className="space-y-2">
            {indexedFiles.map((file) => (
              <div
                key={file}
                className="flex items-center justify-between gap-2 p-2 card-base text-xs text-gray-800 dark:text-gray-200"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <svg
                    className="w-3.5 h-3.5 text-indigo-500 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <span className="truncate font-mono text-[11px]">{file}</span>
                </div>
                {onDeleteDocument && (
                  <button
                    onClick={() => onDeleteDocument(file)}
                    title={`Delete ${file}`}
                    aria-label={`Delete ${file}`}
                    className="p-1 text-gray-400 hover:text-rose-500 transition cursor-pointer shrink-0"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
            Sample Prompts
          </h2>
          <div className="space-y-1.5">
            {SAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => onSelectPrompt(prompt)}
                className="w-full text-left p-2 rounded-lg bg-white dark:bg-gray-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 border border-gray-200 dark:border-gray-800 hover:border-indigo-300 dark:hover:border-indigo-700 text-xs text-gray-700 dark:text-gray-300 transition cursor-pointer"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
