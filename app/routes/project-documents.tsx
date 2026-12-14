import { useState, type FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { ArrowLeft, FileText } from "lucide-react";
import type { Route } from "./+types/project-documents";
import { useAuth } from "../context/AuthContext";
import { LinesSkeleton, Skeleton } from "../components/Skeleton";
import { buttonVariants } from "../components/ui/button";
import { Card, CardHeader, CardTitle } from "../components/ui/card";
import { SearchInput } from "../components/ui/search-input";
import DocumentRow from "../components/DocumentRow";
import UploadButton from "../components/UploadButton";
import { getProject } from "../lib/projects";
import { useDocuments } from "../lib/use-documents";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Documents | AIdotIO" }];
}

/** The whole document list of one project, with search, upload, re-index and delete. */
const DocumentList: FC<{ token: string; projectId: string }> = ({ token, projectId }) => {
  const { docs, loading, error, busy, upload, reindex, remove } = useDocuments(token, projectId);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = term ? (docs ?? []).filter((d) => d.filename.toLowerCase().includes(term)) : (docs ?? []);

  return (
    <Card className="p-6 min-w-0">
      <CardHeader>
        <CardTitle>
          <FileText className="w-4 h-4 text-accent" />
          Documents{docs ? ` (${docs.length})` : ""}
        </CardTitle>
        <UploadButton uploading={busy === "upload"} onFile={upload} />
      </CardHeader>
      {docs && docs.length > 0 && (
        <SearchInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search documents"
          aria-label="Search documents"
          className="mb-4"
        />
      )}
      {error && <p className="mb-3 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {loading ? (
        <LinesSkeleton />
      ) : !docs || docs.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">No documents yet. Upload one so chats have something to answer from.</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">No documents match "{query.trim()}".</p>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-gray-800">
          {visible.map((d) => (
            <DocumentRow key={d.filename} doc={d} busy={busy} onReindex={reindex} onDelete={remove} />
          ))}
        </ul>
      )}
    </Card>
  );
};

/** Documents page at `/projects/:id/documents`. */
const ProjectDocumentsPage: FC = () => {
  const { id } = useParams();
  const { token, isLoading: authLoading } = useAuth();
  const { data: project, isPending, error: loadError } = useQuery({
    queryKey: ["project", token, id],
    queryFn: () => getProject(token!, id!),
    enabled: !!token && !!id,
  });
  const isLoading = !!token && !!id && isPending;
  const error = loadError?.message ?? null;

  const back = (
    <Link
      to={`/projects/${id}`}
      className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-accent mb-6"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      {project ? project.name : "Back to project"}
    </Link>
  );

  if (authLoading || isLoading) {
    return (
      <div role="status" aria-label="Loading documents" className="py-10 space-y-6">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
        <Card className="p-6 min-w-0"><LinesSkeleton /></Card>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="py-10">
        {back}
        <Card className="p-10 text-center">
          <p className="text-sm mb-4">Sign in to view documents.</p>
          <Link to="/sign-in" className={buttonVariants()}>
            Sign In
          </Link>
        </Card>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="py-10">
        {back}
        <Card className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">{error ?? "Project not found"}</Card>
      </div>
    );
  }

  return (
    <div className="py-10">
      {back}
      <h1 className="text-2xl font-bold mb-8">Documents</h1>
      <DocumentList token={token} projectId={project.id} />
    </div>
  );
};

export default ProjectDocumentsPage;
