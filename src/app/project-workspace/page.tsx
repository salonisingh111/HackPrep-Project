import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadWorkspaceHubData } from "@/lib/workspace/foundation-server";
import { AppShell } from "@/components/app-shell/AppShell";
import { WorkspaceHubClient } from "@/components/workspace/WorkspaceHubClient";
import { WorkspaceErrorBoundary } from "@/components/workspace/hub/WorkspaceErrorBoundary";

export const dynamic = "force-dynamic";

interface ProjectWorkspacePageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function ProjectWorkspacePage({ searchParams }: ProjectWorkspacePageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-workspace");

  const [params, data] = await Promise.all([searchParams, loadWorkspaceHubData(user.id, Boolean(user.isAdmin))]);
  if (data.status === "auth_expired") redirect("/?redirectTo=%2Fproject-workspace");
  if (params.projectId) {
    const matched = data.projects.find(
      (p) => p.id === params.projectId || p.centralProjectId === params.projectId
    );
    if (matched) {
      redirect(`/workspace/${encodeURIComponent(matched.id)}/overview`);
    }
  }

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  return (
    <AppShell pageTitle="Project Workspace" userName={displayName} userEmail={user.email}>
      <WorkspaceErrorBoundary>
        <WorkspaceHubClient initialData={data} />
      </WorkspaceErrorBoundary>
    </AppShell>
  );
}
