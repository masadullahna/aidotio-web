import type { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, FileText, MessageSquare, Plus } from "lucide-react";
import type { Route } from "./+types/project";
import { useAuth } from "../context/AuthContext";
import { LinesSkeleton, Skeleton } from "../components/Skeleton";
import { buttonVariants } from "../components/ui/button";
import DocumentRow from "../components/DocumentRow";
import UploadButton from "../components/UploadButton";
import { Card, CardHeader, CardTitle } from "../components/ui/card";
import { getProject, listChats } from "../lib/projects";
import { useDocuments } from "../lib/use-documents";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Project | AIdotIO" }];
}

const muted = "text-sm text-gray-500 dark:text-gray-400";
/** How many documents and chats the project page shows before "View all". */
const PREVIEW = 5;

/** The project's documents (the first few), with upload, re-index and delete. "View all" opens the full list. Chats answer only from these. */
const DocumentsPanel: FC<{ token: string; projectId: string }> = ({ token, projectId }) => {
  const { docs, loading, error, busy, upload, reindex, remove } = useDocuments(token, projectId);

  return (
    <Card className="p-6 min-w-0">
      <CardHeader>
        <CardTitle>
          <FileText className="w-4 h-4 text-accent" />
          Documents
        </CardTitle>
        <UploadButton uploading={busy === "upload"} onFile={upload} />
      </CardHeader>
      {error && <p className="mb-3 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {loading ? (
        <LinesSkeleton />
      ) : !docs || docs.length === 0 ? (
        <p className={muted}>No documents yet. Upload one so chats have something to answer from.</p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {docs.slice(0, PREVIEW).map((d) => (
              <DocumentRow key={d.filename} doc={d} busy={busy} onReindex={reindex} onDelete={remove} />
            ))}
          </ul>
          <ViewAll to={`/projects/${projectId}/documents`} label={`View all documents (${docs.length})`} />
        </>
      )}
    </Card>
  );
};

/** A small "View all" link at the bottom of a card. */
const ViewAll: FC<{ to: string; label: string }> = ({ to, label }) => (
  <Link to={to} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
    {label}
    <ArrowRight className="w-3.5 h-3.5" />
  </Link>
);

/** The project's saved chats (the most recent few), with a button to start a new one. "View all" opens the chat page, whose sidebar lists them all. */
const ChatsPanel: FC<{ token: string; projectId: string }> = ({ token, projectId }) => {
  const { data: chats, error: loadError } = useQuery({
    queryKey: ["chats", token, projectId],
    queryFn: () => listChats(token, projectId),
  });
  const error = loadError?.message ?? null;

  return (
    <Card className="p-6 min-w-0">
      <CardHeader>
        <CardTitle>
          <MessageSquare className="w-4 h-4 text-accent" />
          Chats
        </CardTitle>
        <Link to={`/projects/${projectId}/chat`} className={buttonVariants()}>
          <Plus className="w-4 h-4" />
          New chat
        </Link>
      </CardHeader>
      {error && <p className="mb-3 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {chats === undefined && !loadError ? (
        <LinesSkeleton />
      ) : !chats || chats.length === 0 ? (
        <p className={muted}>No chats in this project yet.</p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {chats.slice(0, PREVIEW).map((c) => (
              <li key={c.id}>
                <Link
                  to={`/projects/${projectId}/chat?session=${c.id}`}
                  className="flex items-center justify-between gap-3 py-2 text-sm hover:text-accent"
                >
                  <span className="truncate">{c.title}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0">
                    {new Date(c.updatedAt).toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ViewAll to={`/projects/${projectId}/chat`} label={`View all chats (${chats.length})`} />
        </>
      )}
    </Card>
  );
};

/** Project page at `/projects/:id`: the project's name with its documents and chats. */
const ProjectPage: FC = () => {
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
      to="/dashboard"
      className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-accent mb-6"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      All projects
    </Link>
  );

  if (authLoading || isLoading) {
    return (
      <div role="status" aria-label="Loading project" className="py-10 space-y-6">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6 min-w-0"><LinesSkeleton /></Card>
          <Card className="p-6 min-w-0"><LinesSkeleton /></Card>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="py-10">
        {back}
        <Card className="p-10 text-center">
          <p className="text-sm mb-4">Sign in to view this project.</p>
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
        <Card className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {error ?? "Project not found"}
        </Card>
      </div>
    );
  }

  return (
    <div className="py-10">
      {back}
      <h1 className="text-2xl font-bold mb-8">{project.name}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <DocumentsPanel token={token} projectId={project.id} />
        <ChatsPanel token={token} projectId={project.id} />
      </div>
    </div>
  );
};

export default ProjectPage;
