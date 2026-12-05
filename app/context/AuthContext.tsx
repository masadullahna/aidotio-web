import { createContext, useContext } from "react";
import type { AuthContextType } from "../types/auth";

/** Holds the signed-in user, token and auth actions. */
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Returns the auth context; throws when used outside AuthProvider. */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
