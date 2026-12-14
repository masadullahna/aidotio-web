import { useState, type FC, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export type AuthMode = "signIn" | "signUp";

interface AuthFormProps {
  mode: AuthMode;
  /** Route to navigate to after a successful sign in or sign up. */
  redirectTo?: string;
}

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

/** Password field with an eye button that toggles visibility. */
const PasswordInput: FC<PasswordInputProps> = ({ value, onChange, placeholder }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        className="pr-11"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        title={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
};


/** Sign-in or sign-up form card used by the /sign-in and /sign-up pages. */
const AuthForm: FC<AuthFormProps> = ({ mode, redirectTo = "/dashboard" }) => {
  const isSignUp = mode === "signUp";
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Submits the form and shows the server's error message on failure. */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignUp) {
        await signUp(username, email, password);
      } else {
        await signIn(identifier, password);
      }
      navigate(redirectTo);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-8">
      <h1 className="text-xl font-bold mb-1">{isSignUp ? "Create your account" : "Welcome back"}</h1>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
        {isSignUp ? "Sign up to upload documents and chat." : "Sign in to continue."}
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignUp ? (
          <>
            <div>
              <Label>Username</Label>
              <Input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Unique username"
                required
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Letters, numbers, underscores, hyphens and dots. Case-preserved.
              </p>
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
              />
            </div>
          </>
        ) : (
          <div>
            <Label>Username or Email</Label>
            <Input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username or email address"
              required
            />
          </div>
        )}

        <div>
          <Label>Password</Label>
          <PasswordInput value={password} onChange={setPassword} placeholder="Enter strong password" />
          {isSignUp && (
            <p className="text-[11px] text-gray-400 mt-1">
              At least 8 chars, 1 uppercase, 1 lowercase, 1 number and 1 symbol
            </p>
          )}
        </div>

        {isSignUp && (
          <div>
            <Label>Confirm Password</Label>
            <PasswordInput
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Re-enter password"
            />
          </div>
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full mt-2">
          {isSubmitting ? (
            <>
              <LoaderCircle className="animate-spin h-4 w-4" />
              <span>Processing...</span>
            </>
          ) : isSignUp ? (
            "Create Account"
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-6">
        {isSignUp ? "Already have an account?" : "New here?"}{" "}
        <Link
          to={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          {isSignUp ? "Sign In" : "Sign Up"}
        </Link>
      </p>
    </div>
  );
};

export default AuthForm;
