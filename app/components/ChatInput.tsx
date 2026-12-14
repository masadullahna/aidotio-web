import { useState, type FC, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, LoaderCircle } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

/** Message box that sends on Enter and inserts a newline on Shift+Enter. */
const ChatInput: FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState("");

  /** Sends the trimmed message unless it is empty or a reply is still loading. */
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  /** Enter submits; Shift+Enter keeps typing on a new line. */
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-transparent"
    >
      <div className="relative w-full flex items-center gap-3 rounded-full border border-gray-300 dark:border-gray-700 bg-gray-50/90 dark:bg-gray-900/90 px-5 py-3.5 shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about the documentation... (Press Enter to send)"
          rows={1}
          disabled={isLoading}
          className="w-full resize-none bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-hidden min-h-[24px] max-h-32 leading-relaxed"
        />

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          aria-label="Send message"
          className="shrink-0 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-medium text-xs transition shadow-xs cursor-pointer flex items-center justify-center h-8 w-8"
        >
          {isLoading ? (
            <LoaderCircle className="animate-spin h-4 w-4" />
          ) : (
            <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
          )}
        </button>
      </div>
    </form>
  );
};

export default ChatInput;
