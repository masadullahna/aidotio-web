import type { FC } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import type { ProjectDocument } from "../lib/projects";
import { Button } from "./ui/button";

interface DocumentRowProps {
  doc: ProjectDocument;
  /** The key of the row an action is running on, or null when idle. */
  busy: string | null;
  onReindex: (filename: string) => void;
  onDelete: (filename: string) => void;
}

/** One document: name, chunk count, and re-index and delete buttons. */
const DocumentRow: FC<DocumentRowProps> = ({ doc, busy, onReindex, onDelete }) => (
  <li className="flex items-center gap-2 py-2">
    <span className="flex-1 truncate text-sm" title={doc.filename}>
      {doc.filename}
    </span>
    <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0">{doc.chunks} chunks</span>
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Re-index ${doc.filename}`}
      title="Re-index"
      disabled={busy !== null}
      onClick={() => onReindex(doc.filename)}
    >
      <RefreshCw className={`w-4 h-4 ${busy === doc.filename ? "animate-spin" : ""}`} />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Delete ${doc.filename}`}
      title="Delete"
      disabled={busy !== null}
      onClick={() => onDelete(doc.filename)}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  </li>
);

export default DocumentRow;
