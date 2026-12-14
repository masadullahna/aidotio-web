import type { FC } from "react";
import type { Route } from "./+types/sign-up";
import AuthForm from "../components/AuthForm";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Sign Up | AIdotIO" }];
}

/** Sign-up page at `/sign-up`. */
const SignUp: FC = () => (
  <div className="flex justify-center py-16">
    <AuthForm mode="signUp" />
  </div>
);

export default SignUp;
