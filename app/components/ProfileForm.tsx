import { useState, useEffect, type FC, type FormEvent } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { Button, buttonVariants } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";

/** Card for viewing and editing the user's first name, last name and mobile number. */
const ProfileForm: FC = () => {
  const { user, token, isLoading } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user?.profile) {
      setFirstName(user.profile.firstName || "");
      setLastName(user.profile.lastName || "");
      setMobilePhone(user.profile.mobilePhone || "");
    }
  }, [user]);

  if (isLoading) return null;

  if (!user) {
    return (
      <Card className="w-full max-w-md p-8 text-center">
        <p className="text-sm mb-4">Sign in to view and edit your profile.</p>
        <Link to="/sign-in" className={buttonVariants()}>
          Sign In
        </Link>
      </Card>
    );
  }

  /** Saves the profile through the API and reports success or the server's error. */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`${API_BASE}/users/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: firstName.trim() || undefined,
          lastName: lastName.trim() || undefined,
          mobilePhone: mobilePhone.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Failed to update profile."
        );
      }

      if (user.profile) {
        user.profile.firstName = data.firstName;
        user.profile.lastName = data.lastName;
        user.profile.mobilePhone = data.mobilePhone;
      }

      setSuccessMsg("Profile updated successfully.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="text-xl font-bold mb-1">Edit Profile</h1>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
        @{user.username} ({user.email})
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>First Name</Label>
          <Input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="e.g. Muhammad"
          />
        </div>

        <div>
          <Label>Last Name</Label>
          <Input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="e.g. Asad"
          />
        </div>

        <div>
          <Label>Mobile Phone</Label>
          <Input
            type="tel"
            value={mobilePhone}
            onChange={(e) => setMobilePhone(e.target.value)}
            placeholder="e.g. +923001234567"
          />
        </div>

        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? "Saving..." : "Save Profile"}
        </Button>
      </form>
    </Card>
  );
};

export default ProfileForm;
