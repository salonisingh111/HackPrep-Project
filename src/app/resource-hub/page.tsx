import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadResourceHubData } from "@/lib/resources/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { ResourceHubClient } from "@/components/resource-hub/ResourceHubClient";

export default async function ResourceHubPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fresource-hub");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const data = await loadResourceHubData(user.id);

  return (
    <AppShell pageTitle="Resource Hub" userName={displayName} userEmail={user.email}>
      <ResourceHubClient
        resources={data.resources}
        winners={data.winners}
        bookmarks={data.bookmarks}
      />
    </AppShell>
  );
}
