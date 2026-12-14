import { type FC } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Route } from "./+types/dashboard";
import ProjectsView from "../components/ProjectsView";
import { useAuth } from "../context/AuthContext";
import { listProjects, type Project } from "../lib/projects";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Dashboard | AIdotIO" }];
}

/** Post-login landing route at `/dashboard`: the signed-in user's projects. */
const DashboardPage: FC = () => {
  const { token, isLoading: authLoading } = useAuth();
  const { data, isPending, error } = useQuery({
    queryKey: ["projects", token],
    queryFn: () => listProjects(token!),
    enabled: !!token,
  });
  const projects: Project[] = data ?? [];
  const isLoading = !!token && isPending;

  let message: string | undefined;
  if (!token) message = "Sign in to see your projects.";
  else if (error) message = error.message;

  return (
    <div className="py-10">
      <ProjectsView projects={projects} message={message} loading={authLoading || isLoading} />
    </div>
  );
};

export default DashboardPage;
