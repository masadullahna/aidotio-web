import type { FC } from "react";
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import { FormSkeleton } from "../components/Skeleton";

/** Layout for sign-in and sign-up: signed-in users go straight to the dashboard. */
const GuestOnly: FC = () => {
  const { token, isLoading } = useAuth();
  if (isLoading) return <FormSkeleton />;
  if (token) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

export default GuestOnly;
