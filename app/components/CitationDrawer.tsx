import type { FC } from "react";
import type { RetrievedPassage } from "../types/chat";

interface CitationDrawerProps {
  passages: RetrievedPassage[];
  onClose: () => void;
}

/** Side drawer listing the passages retrieved as evidence for an answer. */
const CitationDrawer: FC<CitationDrawerProps> = ({ passages, onClose }) => {
  return (
    <aside className="w-96 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-5 shrink-0 h-full overflow-y-auto flex flex-col gap-4 shadow-sm animate-in slide-in-from-right duration-200">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
            Retrieved Passages & Evidence
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {passages.length} source passages used for grounding
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close drawer"
          className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        {passages.map((passage, index) => (
          <div
            key={index}
            className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              <span className="truncate">
                {passage.metadata.source ?? "Document"}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800">
                Score: {passage.score ? passage.score.toFixed(3) : "N/A"}
              </span>
            </div>

            <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              Section: {passage.metadata.section ?? "General"}
            </div>

            <pre className="p-2.5 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {passage.content}
            </pre>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default CitationDrawer;
