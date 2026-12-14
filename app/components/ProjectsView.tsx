import { CardSkeleton } from "./Skeleton";
import { useEffect, useState, type FC } from "react";
import { Link } from "react-router";
import { FileText, FolderOpen, LayoutGrid, List, MessageSquare, Plus } from "lucide-react";
import type { Project } from "../lib/projects";
import { Card, cardStyles } from "./ui/card";
import { Button, buttonVariants } from "./ui/button";
import { cn } from "../lib/utils";
import { SearchInput } from "./ui/search-input";

type ViewMode = "grid" | "list";

const VIEW_KEY = "aidotio.dashboard.view";

/** Reads and persists the chosen view; defaults to grid and restores the saved one after mount. */
function useViewMode(): [ViewMode, (mode: ViewMode) => void] {
  const [view, setView] = useState<ViewMode>("grid");

  useEffect(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    if (saved === "grid" || saved === "list") setView(saved);
  }, []);

  const update = (mode: ViewMode) => {
    setView(mode);
    localStorage.setItem(VIEW_KEY, mode);
  };

  return [view, update];
}

/** Formats an ISO date as e.g. "Dec 9". */
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });

/** Document and chat counts; renders nothing until the API provides them. */
const Counts: FC<{ project: Project }> = ({ project }) => {
  if (project.documentCount === undefined && project.chatCount === undefined) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-4 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
      <span className="inline-flex items-center gap-1.5">
        <FileText className="w-3.5 h-3.5" />
        {project.documentCount ?? 0} docs
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MessageSquare className="w-3.5 h-3.5" />
        {project.chatCount ?? 0} chats
      </span>
    </div>
  );
};

const ProjectCard: FC<{ project: Project }> = ({ project }) => (
  <Link
    to={`/projects/${project.id}`}
    className={cn(cardStyles, "min-w-0 p-3 sm:p-5 flex flex-col gap-3 sm:gap-4 hover:border-accent transition")}
  >
    <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-accent/15 text-accent flex items-center justify-center shrink-0">
        <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
      <h3 className="min-w-0 text-sm sm:text-base font-semibold truncate">{project.name}</h3>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mt-auto">
      <Counts project={project} />
      <span className="text-[10px] sm:text-[11px] text-gray-400 ml-auto">{formatDate(project.updatedAt)}</span>
    </div>
  </Link>
);

const ProjectRow: FC<{ project: Project }> = ({ project }) => (
  <Link
    to={`/projects/${project.id}`}
    className={cn(cardStyles, "min-w-0 px-3 py-3 sm:px-5 sm:py-4 flex items-center gap-2.5 sm:gap-4 hover:border-accent transition")}
  >
    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-accent/15 text-accent flex items-center justify-center shrink-0">
      <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5" />
    </div>
    <h3 className="text-sm sm:text-base font-semibold truncate min-w-0 flex-1">{project.name}</h3>
    <div className="hidden sm:block">
      <Counts project={project} />
    </div>
    <span className="text-[10px] sm:text-[11px] text-gray-400 sm:w-12 text-right shrink-0">
      {formatDate(project.updatedAt)}
    </span>
  </Link>
);

interface ProjectsViewProps {
  projects: Project[];
  /** Shown in place of the projects, e.g. when signed out or on an error. */
  message?: string;
  /** Show shimmer placeholders instead of the projects. */
  loading?: boolean;
}

/** Projects heading with a grid/list switch (remembered between visits), a New Project button and the projects in the chosen layout. */
const ProjectsView: FC<ProjectsViewProps> = ({ projects, message, loading }) => {
  const [view, setView] = useViewMode();
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = term ? projects.filter((p) => p.name.toLowerCase().includes(term)) : projects;

  const toggle = (mode: ViewMode, label: string, icon: typeof LayoutGrid) => {
    const Icon = icon;
    const active = view === mode;
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setView(mode)}
        aria-label={label}
        aria-pressed={active}
        title={label}
        className={
          active
            ? "bg-white dark:bg-gray-900 text-accent shadow-xs hover:bg-white dark:hover:bg-gray-900"
            : "hover:text-gray-800 dark:hover:text-gray-200"
        }
      >
        <Icon className="w-4 h-4" />
      </Button>
    );
  };

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        {/* Fills the space between the heading and the layout switch; below md it gets a row of its own. */}
        <SearchInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search projects"
          aria-label="Search projects"
          className="order-last w-full md:order-none md:w-auto md:flex-1 min-w-0"
        />
        <div className="flex items-center gap-2 sm:gap-3 ml-auto max-sm:w-full">
          <div
            role="group"
            aria-label="Layout"
            className="inline-flex items-center p-1 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          >
            {toggle("grid", "Grid view", LayoutGrid)}
            {toggle("list", "List view", List)}
          </div>
          <Link to="/projects/new" className={cn(buttonVariants(), "flex-1 sm:flex-none")}>
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div role="status" aria-label="Loading projects" className={view === "grid" ? "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" : "flex flex-col gap-3"}>
          {Array.from({ length: 3 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : message ? (
        <Card className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {message}
        </Card>
      ) : projects.length === 0 ? (
        <Card className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          No projects yet. Create your first one.
        </Card>
      ) : visible.length === 0 ? (
        <Card className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          No projects match "{query.trim()}".
        </Card>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {visible.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((p) => (
            <ProjectRow key={p.id} project={p} />
          ))}
        </div>
      )}
    </section>
  );
};

export default ProjectsView;
