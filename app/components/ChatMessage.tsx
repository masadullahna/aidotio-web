import { useState, type FC } from "react";
import type { Message, RetrievedPassage } from "../types/chat";
import MarkdownContent from "./MarkdownContent";
import { Skeleton } from "./Skeleton";
import { ChevronDown, Paperclip } from "lucide-react";

interface ChatMessageProps {
  message: Message;
  /** The answer has not started arriving: show shimmer lines inside the bubble instead of an empty one. */
  waiting?: boolean;
  onViewPassages?: (passages: RetrievedPassage[]) => void;
}

/**
 * Removes inline "[Source: file, Section: x]" tags from an answer (the sources are shown in their own panel below it).
 * Also drops a tag that is still arriving while the answer streams, so a half-written "[Sour" never flashes.
 */
const stripSourceTags = (text: string) => {
  if (!text.includes("[S")) return text; // nothing to remove: leave the text (and any code in it) untouched
  return text
    .replace(/[ \t]*\[Source:[^\]]*\]/g, "")
    .replace(/[ \t]*\[(?:Source:?[^\]]*|S|So|Sou|Sour|Sourc)$/, "")
    .replace(/[ \t]+([.,;:!?])/g, "$1");
};

/** One chat bubble. Assistant replies render as markdown with citation badges; user messages stay plain text. */
const ChatMessage: FC<ChatMessageProps> = ({ message, waiting = false, onViewPassages }) => {
  const isUser = message.sender === "user";
  const [sourcesOpen, setSourcesOpen] = useState(false);

  return (
    <div className={`flex gap-3.5 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
          isUser
            ? "bg-indigo-600 text-white rounded-br-xs shadow-sm"
            : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-xs shadow-xs"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.text}</p>
        ) : waiting ? (
          <div role="status" aria-label="Generating answer" className="space-y-2 w-64 max-w-full py-1">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        ) : (
          <MarkdownContent text={stripSourceTags(message.text)} />
        )}

        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-800">
            <button
              onClick={() => setSourcesOpen((o) => !o)}
              aria-expanded={sourcesOpen}
              className="w-full flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer"
            >
              <span>Sources</span>
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-accent text-ink font-bold flex items-center justify-center">
                {message.citations.length}
              </span>
              <ChevronDown className={`w-4 h-4 ml-auto transition ${sourcesOpen ? "rotate-180" : ""}`} />
            </button>

            {sourcesOpen && (
              <ol className="mt-2 space-y-1.5">
                {message.citations.map((cite, i) => {
                  const parsed = cite.match(/^Source:\s*(.+?),\s*Section:\s*(.+)$/);
                  const matching = (message.passages ?? []).filter(
                    (p) => parsed && p.metadata.source === parsed[1] && p.metadata.section === parsed[2],
                  );
                  // Open the passages behind this citation; fall back to all of them if none match exactly.
                  const passages = matching.length > 0 ? matching : (message.passages ?? []);
                  const clickable = !!onViewPassages && passages.length > 0;
                  const body = (
                    <>
                      <span className="shrink-0 w-5 h-5 rounded-full bg-accent text-ink font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-left">
                        <span className="flex items-center gap-1.5 font-semibold text-gray-900 dark:text-gray-100 break-all">
                          <Paperclip className="w-3 h-3 shrink-0 text-accent" />
                          {parsed ? parsed[1] : cite}
                        </span>
                        {parsed && (
                          <span className="block mt-0.5 text-gray-500 dark:text-gray-400 break-words">
                            Section: {parsed[2]}
                          </span>
                        )}
                      </span>
                      {clickable && <span aria-hidden="true" className="text-accent">&rarr;</span>}
                    </>
                  );
                  const rowClass =
                    "w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-[11px] bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700";
                  return (
                    <li key={i}>
                      {clickable ? (
                        <button
                          onClick={() => onViewPassages!(passages)}
                          title="Open this source on the right"
                          className={`${rowClass} hover:border-accent cursor-pointer transition`}
                        >
                          {body}
                        </button>
                      ) : (
                        <div className={rowClass}>{body}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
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
