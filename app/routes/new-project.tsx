import { useState, type FC, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import type { Route } from "./+types/new-project";
import { useAuth } from "../context/AuthContext";
import { createProject } from "../lib/projects";
import { FormSkeleton } from "../components/Skeleton";
import { Button, buttonVariants } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "New Project | AIdotIO" }];
}


/** Form page at `/projects/new` for naming a new project. */
const NewProject: FC = () => {
  const { token, isLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Creates the project and returns to the dashboard; shows the server's message on failure, e.g. a duplicate name. */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await createProject(token, name.trim());
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      navigate("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <FormSkeleton />;

  if (!token) {
    return (
      <div className="flex justify-center py-16">
        <Card className="w-full max-w-md p-8 text-center">
          <p className="text-sm mb-4">Sign in to create a project.</p>
          <Link to="/sign-in" className={buttonVariants()}>
            Sign In
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex justify-center py-16">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-xl font-bold mb-1">New Project</h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
          A project holds its own documents and the chats about them.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. NestJS Docs"
              maxLength={100}
              required
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 pt-2">
            <Link to="/dashboard" className={buttonVariants({ variant: "secondary" })}>
              Cancel
            </Link>
            <Button type="submit" disabled={isSubmitting} className="sm:flex-1">
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin h-4 w-4" />
                  <span>Creating...</span>
                </>
              ) : (
                "Create Project"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default NewProject;
