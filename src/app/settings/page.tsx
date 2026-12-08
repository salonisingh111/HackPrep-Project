import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadUserSettings } from "@/lib/settings/server";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default async function SettingsPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fsettings");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const initialSettings = await loadUserSettings(user.id);

  return (
    <SettingsClient
      userName={displayName}
      initialEmail={user.email}
      initialSettings={initialSettings}
    />
  );
}
