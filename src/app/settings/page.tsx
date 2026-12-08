import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default async function SettingsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fsettings");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  return <SettingsClient userName={displayName} userEmail={user.email} />;
}
