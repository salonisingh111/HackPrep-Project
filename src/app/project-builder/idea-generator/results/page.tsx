import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  loadDiscoveryRunById,
  loadSavedDiscoveryIdeas,
} from "@/lib/idea-discovery/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { IdeaResultsClient } from "@/components/project-builder/idea-discovery/IdeaResultsClient";

interface ResultsPageProps {
  searchParams: Promise<{ requestId?: string; mode?: string }>;
}

export default async function IdeaDiscoveryResultsPage({ searchParams }: ResultsPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fidea-generator%2Fresults");

  const params = await searchParams;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  const [initialPayload, saved] = await Promise.all([
    params.requestId ? loadDiscoveryRunById(user.id, params.requestId) : Promise.resolve(null),
    loadSavedDiscoveryIdeas(user.id),
  ]);

  return (
    <AppShell pageTitle="Idea Discovery · Results" userName={displayName} userEmail={user.email}>
      <IdeaResultsClient
        initialPayload={initialPayload}
        initialSavedRecords={saved.records}
        shouldAutoGenerate={params.mode === "generate"}
      />
    </AppShell>
  );
}
