import { useState } from "react";
import type { FC, ReactNode } from "react";

interface CodeBlockProps {
  language: string;
  children: ReactNode;
  rawText: string;
}

/** Fenced code block with a language label and copy-to-clipboard button. */
const CodeBlock: FC<CodeBlockProps> = ({ language, children, rawText }) => {
  const [copied, setCopied] = useState(false);

  /** Copies the raw code to the clipboard and shows 'Copied' briefly. */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked on insecure origins; fail silently.
    }
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-950">
      <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <span>{language || "text"}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
          className="cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-xs leading-relaxed">
        <code className={`hljs language-${language}`}>{children}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
