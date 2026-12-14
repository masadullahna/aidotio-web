import { useRef, type FC } from "react";
import { Upload } from "lucide-react";
import { Button } from "./ui/button";

/** File types the AI service can read. */
export const ACCEPT = ".md,.txt,.pdf,.docx,.pptx,.xlsx,.csv,.json,.yaml,.yml,.html,.htm";

/** An Upload button that opens the file picker and passes the chosen file on. */
const UploadButton: FC<{ uploading: boolean; onFile: (file: File) => void }> = ({ uploading, onFile }) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant="secondary" onClick={() => input.current?.click()} disabled={uploading}>
        <Upload className="w-4 h-4" />
        {uploading ? "Uploading..." : "Upload"}
      </Button>
      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onFile(file);
        }}
      />
    </>
  );
};

export default UploadButton;
