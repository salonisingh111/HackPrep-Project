import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadBlueprintById } from "@/lib/blueprint/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { BlueprintHandoffClient } from "@/components/blueprint/BlueprintHandoffClient";
import { Button } from "@/components/ui/button";

interface BlueprintHandoffPageProps {
  params: Promise<{ id: string }>;
}

export default async function BlueprintHandoffPage({ params }: BlueprintHandoffPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fblueprint");

  const { id } = await params;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const loaded = await loadBlueprintById(user.id, id);

  return (
    <AppShell pageTitle="Approve & Hand Off" userName={displayName} userEmail={user.email}>
      {loaded.record ? (
        <BlueprintHandoffClient record={loaded.record} />
      ) : (
        <div className="mx-auto max-w-lg rounded-2xl border border-border-main bg-bg-card p-8 text-center">
          <h1 className="text-lg font-bold text-text-main">Blueprint not found</h1>
          <Button asChild size="sm" className="mt-4">
            <Link href="/project-builder/blueprint">Return to Blueprints</Link>
          </Button>
        </div>
      )}
    </AppShell>
  );
}
