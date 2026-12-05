import type { FC, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import CodeBlock from "./CodeBlock";

interface MarkdownContentProps {
  text: string;
}

/** Recursively flattens React children into the plain text they render. */
const nodeToText = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeToText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return nodeToText((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
};

/** Renders assistant markdown (GFM) with highlighted, copyable code blocks. */
const MarkdownContent: FC<MarkdownContentProps> = ({ text }) => (
  <div className="space-y-2 break-words">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={{
        pre: ({ children }) => <>{children}</>,
        code: ({ className, children }) => {
          const match = /language-(\w+)/.exec(className ?? "");
          if (!match) {
            return (
              <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[0.85em]">
                {children}
              </code>
            );
          }
          return (
            <CodeBlock language={match[1]} rawText={nodeToText(children).replace(/\n$/, "")}>
              {children}
            </CodeBlock>
          );
        },
        p: ({ children }) => <p className="whitespace-pre-wrap">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-5 space-y-1">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1">{children}</ol>,
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="text-indigo-600 dark:text-indigo-400 underline"
          >
            {children}
          </a>
        ),
        h1: ({ children }) => <h1 className="text-base font-bold">{children}</h1>,
        h2: ({ children }) => <h2 className="text-sm font-bold">{children}</h2>,
        h3: ({ children }) => <h3 className="text-sm font-semibold">{children}</h3>,
        table: ({ children }) => (
          <div className="overflow-x-auto">
            <table className="text-xs border-collapse">{children}</table>
          </div>
        ),
        th: ({ children }) => (
          <th className="border border-gray-300 dark:border-gray-700 px-2 py-1 text-left">{children}</th>
        ),
        td: ({ children }) => (
          <td className="border border-gray-300 dark:border-gray-700 px-2 py-1">{children}</td>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  </div>
);

export default MarkdownContent;
