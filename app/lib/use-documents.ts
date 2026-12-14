import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteDocument, listDocuments, reindexDocument, uploadDocument } from "./projects";

/** One project's documents plus the actions on them (upload, re-index, delete). Used by the project page and the documents page. */
export function useDocuments(token: string, projectId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["documents", token, projectId];
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data: docs, error: loadError } = useQuery({ queryKey, queryFn: () => listDocuments(token, projectId) });

  /** Runs one action, shows its error, then refreshes the list. `key` says which row is busy. */
  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key);
    setActionError(null);
    try {
      await action();
      await queryClient.invalidateQueries({ queryKey });
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return {
    docs,
    loading: docs === undefined && !loadError,
    error: actionError ?? loadError?.message ?? null,
    busy,
    upload: (file: File) => run("upload", () => uploadDocument(token, projectId, file)),
    reindex: (filename: string) => run(filename, () => reindexDocument(token, projectId, filename)),
    remove: (filename: string) => {
      if (confirm(`Delete "${filename}" from this project?`)) run(filename, () => deleteDocument(token, projectId, filename));
    },
  };
}
