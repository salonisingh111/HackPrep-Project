import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadWorkspaceProjectDetail } from "@/lib/workspace/foundation-server";
import { WORKSPACE_TABS, type WorkspaceTab } from "@/lib/workspace/types";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { WorkspaceProjectShell } from "@/components/workspace/WorkspaceProjectShell";

export const dynamic = "force-dynamic";

export default async function WorkspaceProjectTabPage({
  params,
}: {
  params: Promise<{ projectId: string; tab: string }>;
}) {
  const user = await getAuthenticatedUser();
  const { projectId, tab } = await params;
  if (!user) redirect(`/?redirectTo=${encodeURIComponent(`/workspace/${projectId}/${tab}`)}`);

  if (!(WORKSPACE_TABS as readonly string[]).includes(tab)) {
    redirect(`/workspace/${encodeURIComponent(projectId)}/overview`);
  }

  const activeTab = tab as WorkspaceTab;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const detail = await loadWorkspaceProjectDetail(user.id, projectId);

  return (
    <AppShell pageTitle="Project Workspace" userName={displayName} userEmail={user.email}>
      {detail ? (
        <WorkspaceProjectShell initialData={detail} activeTab={activeTab} currentUserId={user.id} />
      ) : (
        <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-border-main bg-bg-card p-8 text-center">
          <h1 className="text-lg font-bold text-text-main">Workspace project not found</h1>
          <p className="text-xs text-text-secondary">
            This project does not exist or you are not a member of its Team Hub team.
          </p>
          <Button asChild size="sm">
            <Link href="/project-workspace">Back to My projects</Link>
          </Button>
        </div>
      )}
    </AppShell>
  );
}
