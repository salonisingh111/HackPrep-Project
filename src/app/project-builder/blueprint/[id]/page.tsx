import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { countBlueprintsForUser, loadBlueprintById } from "@/lib/blueprint/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { BlueprintWorkspaceClient } from "@/components/blueprint/BlueprintWorkspaceClient";
import { Button } from "@/components/ui/button";

interface BlueprintDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BlueprintWorkspacePage({ params }: BlueprintDetailPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fblueprint");

  const { id } = await params;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const [loaded, savedCount] = await Promise.all([
    loadBlueprintById(user.id, id),
    countBlueprintsForUser(user.id),
  ]);

  return (
    <AppShell pageTitle="Technical Blueprint" userName={displayName} userEmail={user.email}>
      {loaded.record ? (
        <BlueprintWorkspaceClient initialRecord={loaded.record} initialSavedCount={savedCount} />
      ) : (
        <div className="mx-auto max-w-lg rounded-2xl border border-border-main bg-bg-card p-8 text-center">
          <h1 className="text-lg font-bold text-text-main">Blueprint not found</h1>
          <p className="mt-1 text-xs text-text-secondary">
            {loaded.errorMessage ?? "This blueprint does not exist or belongs to another account."}
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/project-builder/blueprint">Return to Blueprints</Link>
          </Button>
        </div>
      )}
    </AppShell>
  );
}
