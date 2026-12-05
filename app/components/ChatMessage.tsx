import type { FC } from "react";
import type { Message, RetrievedPassage } from "../types/chat";
import MarkdownContent from "./MarkdownContent";

interface ChatMessageProps {
  message: Message;
  onViewPassages?: (passages: RetrievedPassage[]) => void;
}

/** One chat bubble. Assistant replies render as markdown with citation badges; user messages stay plain text. */
const ChatMessage: FC<ChatMessageProps> = ({ message, onViewPassages }) => {
  const isUser = message.sender === "user";

  return (
    <div className={`flex gap-3.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-indigo-600 shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1 shadow-xs">
          AI
        </div>
      )}

      <div
        className={`max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
          isUser
            ? "bg-indigo-600 text-white rounded-br-xs shadow-sm"
            : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-xs shadow-xs"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.text}</p>
        ) : (
          <MarkdownContent text={message.text} />
        )}

        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
              Citations:
            </span>
            {message.citations.map((cite, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
              >
                <svg
                  className="w-3 h-3 text-indigo-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
                <span>{cite}</span>
              </span>
            ))}

            {message.passages && message.passages.length > 0 && onViewPassages && (
              <button
                onClick={() => onViewPassages(message.passages!)}
                className="ml-auto text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <span>Inspect Passages</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            )}
          </div>
        )}

        <div
          className={`text-[10px] mt-1.5 ${
            isUser ? "text-indigo-200 text-right" : "text-gray-400 text-left"
          }`}
        >
          {message.timestamp}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
