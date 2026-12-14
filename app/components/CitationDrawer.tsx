import type { FC } from "react";
import type { RetrievedPassage } from "../types/chat";
import { X } from "lucide-react";
import { Button } from "./ui/button";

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
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close drawer">
          <X className="w-4 h-4" />
        </Button>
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
