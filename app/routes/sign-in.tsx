import type { FC } from "react";
import type { Route } from "./+types/sign-in";
import AuthForm from "../components/AuthForm";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Sign In | AIdotIO" }];
}

/** Sign-in page at `/sign-in`. */
const SignIn: FC = () => (
  <div className="flex justify-center py-16">
    <AuthForm mode="signIn" />
  </div>
);

export default SignIn;
