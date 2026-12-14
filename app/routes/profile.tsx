import type { FC } from "react";
import type { Route } from "./+types/profile";
import ProfileForm from "../components/ProfileForm";

/** Page title. */
export function meta({}: Route.MetaArgs) {
  return [{ title: "Profile | AIdotIO" }];
}

/** Profile page at `/profile`. */
const Profile: FC = () => (
  <div className="flex justify-center py-16">
    <ProfileForm />
  </div>
);

export default Profile;
