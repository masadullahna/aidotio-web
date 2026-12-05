/** Signed-in user as returned by the API. */
export interface AuthUser {
  id: string;
  username: string;
  email: string;
  profile?: {
    firstName?: string | null;
    lastName?: string | null;
    mobilePhone?: string | null;
  } | null;
}

/** Auth state and actions exposed by the auth context. */
export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  signIn: (identifier: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
}
