import type { FC } from "react";
import { Navigate, useParams, useSearchParams } from "react-router";
import type { Route } from "./+types/project-chat";
import ThemeProvider from "../context/ThemeProvider";
import AuthProvider from "../context/AuthProvider";
import Dashboard from "../components/Dashboard";
import { ChatSkeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Chat | AIdotIO" }];
}

/** Chat inside one project at `/projects/:id/chat`; `?session=` opens a saved chat. Answers come only from that project's documents. */
const ChatGate: FC = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { token, isLoading } = useAuth();
  const session = params.get("session") ?? undefined;
  if (isLoading) return <ChatSkeleton />;
  if (!token) return <Navigate to="/sign-in" replace />;
  return <Dashboard key={`${id}-${session ?? "new"}`} projectId={id!} initialSessionId={session} />;
};

const ProjectChat: FC = () => (
  <ThemeProvider>
    <AuthProvider>
      <ChatGate />
    </AuthProvider>
  </ThemeProvider>
);

export default ProjectChat;
