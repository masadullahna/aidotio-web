import type { FC } from "react";
import type { SystemHealth } from "../types/chat";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

interface HeaderProps {
  health: SystemHealth;
  isIndexing: boolean;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onReindex: () => void;
  onOpenUpload: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}

/** Top bar with theme switcher, upload and re-index actions, health pills and the sign-in or account button. */
const Header: FC<HeaderProps> = ({
  health,
  isIndexing,
  isSidebarOpen,
  onToggleSidebar,
  onReindex,
  onOpenUpload,
  onOpenProfile,
  onOpenAuth,
}) => {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div>
          <h1 className="font-semibold text-gray-900 dark:text-gray-100 text-lg leading-tight">
            AIdotIO RAG Assistant
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Grounded RAG with strict citations & hallucination safeguards
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-label="Theme selection"
          className="inline-flex items-center p-1 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-medium"
        >
          {(["system", "light", "dark"] as const).map((option) => {
            const active = theme === option;
            return (
              <button
                key={option}
                onClick={() => setTheme(option)}
                className={`px-3.5 py-1.5 rounded-full capitalize transition cursor-pointer ${active
                    ? "bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                  }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <button
          onClick={onOpenUpload}
          className="btn-secondary"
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
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          <span>Upload</span>
        </button>

        <button
          onClick={onReindex}
          disabled={isIndexing}
          className="btn-secondary"
        >
          <svg
            className={`w-3.5 h-3.5 ${isIndexing ? "animate-spin" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span>{isIndexing ? "Indexing..." : "Re-index"}</span>
        </button>

        {user ? (
          <div className="flex items-center gap-3 pl-2 border-l border-gray-200 dark:border-gray-800">
            <button
              onClick={onOpenProfile}
              title="Edit Profile"
              className="flex items-center gap-2.5 text-left hover:opacity-80 transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-linear-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold uppercase shadow-xs">
                {user.username.slice(0, 2)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 leading-none">
                  {user.username}
                </p>
                <p className="text-[10px] text-gray-400 leading-none mt-0.5">
                  {user.email}
                </p>
              </div>
            </button>
            <button
              onClick={signOut}
              title="Sign Out"
              aria-label="Sign out"
              className="p-1.5 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="btn-primary"
          >
            Sign In / Sign Up
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
