import type { FC } from "react";
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import { PageSkeleton } from "../components/Skeleton";

/** Layout for private pages: waits for the session to load, then sends signed-out visitors to the sign-in page. */
const RequireAuth: FC = () => {
  const { token, isLoading } = useAuth();
  if (isLoading) return <PageSkeleton />;
  if (!token) return <Navigate to="/sign-in" replace />;
  return <Outlet />;
};

export default RequireAuth;
