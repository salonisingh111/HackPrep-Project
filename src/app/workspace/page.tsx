import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadWorkspaceHubData } from "@/lib/workspace/foundation-server";
import { AppShell } from "@/components/app-shell/AppShell";
import { WorkspaceHubClient } from "@/components/workspace/WorkspaceHubClient";
import { WorkspaceErrorBoundary } from "@/components/workspace/hub/WorkspaceErrorBoundary";

export const dynamic = "force-dynamic";

export default async function WorkspaceHubPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fworkspace");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const data = await loadWorkspaceHubData(user.id, Boolean(user.isAdmin));
  if (data.status === "auth_expired") redirect("/?redirectTo=%2Fworkspace");

  return (
    <AppShell pageTitle="Project Workspace" userName={displayName} userEmail={user.email}>
      <WorkspaceErrorBoundary>
        <WorkspaceHubClient initialData={data} />
      </WorkspaceErrorBoundary>
    </AppShell>
  );
}
