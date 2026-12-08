import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadWorkspaceData } from "@/lib/workspace/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { ProjectWorkspaceClient } from "@/components/project-workspace/ProjectWorkspaceClient";

interface ProjectWorkspacePageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function ProjectWorkspacePage({ searchParams }: ProjectWorkspacePageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-workspace");

  const params = await searchParams;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const initialData = await loadWorkspaceData(user.id, params.projectId);

  return (
    <AppShell pageTitle="Project Workspace" userName={displayName} userEmail={user.email}>
      <ProjectWorkspaceClient initialData={initialData} />
    </AppShell>
  );
}
