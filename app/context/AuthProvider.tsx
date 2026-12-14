import { useState, useEffect, type FC, type ReactNode } from "react";
import type { AuthUser } from "../types/auth";
import { AuthContext } from "./AuthContext";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";
const TOKEN_KEY = "aidotio_auth_token";
const RESTORE_ATTEMPTS = 3;
const RESTORE_TIMEOUT_MS = 15_000;

interface AuthProviderProps {
  children: ReactNode;
}

/** Provides auth state and persists the access token in localStorage. */
const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the session on load; an expired or invalid token is discarded.
  useEffect(() => {
    async function loadUser() {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        setIsLoading(false);
        return;
      }

      // Only a 401/403 proves the token is bad. A 5xx or a network error usually means the
      // server or database is still waking up, so retry and keep the token for the next load.
      for (let attempt = 0; attempt < RESTORE_ATTEMPTS; attempt++) {
        if (cancelled) return;
        try {
          const res = await fetch(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${savedToken}` },
            signal: AbortSignal.timeout(RESTORE_TIMEOUT_MS),
          });

          if (res.ok) {
            const userData = await res.json();
            if (cancelled) return;
            setUser(userData);
            setToken(savedToken);
            break;
          }
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem(TOKEN_KEY);
            break;
          }
        } catch {
          // Network error or timeout: treated like a 5xx and retried.
        }
        if (attempt < RESTORE_ATTEMPTS - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
        }
      }
      if (!cancelled) setIsLoading(false);
    }

    let cancelled = false;
    loadUser();
    return () => {
      cancelled = true;
    };
  }, []);

  /** Signs in with a username or email, stores the token and sets the user. */
  const signIn = async (identifier: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/sign-in`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to sign in");
    }

    const accessToken = data.token.accessToken;
    localStorage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);
    setUser(data.user);
  };

  /** Creates an account, stores the token and sets the user. */
  const signUp = async (username: string, email: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/sign-up`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        Array.isArray(data.message) ? data.message.join(", ") : data.message || "Failed to sign up"
      );
    }

    const accessToken = data.token.accessToken;
    localStorage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);
    setUser(data.user);
  };

  /** Clears the stored token and user. */
  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
