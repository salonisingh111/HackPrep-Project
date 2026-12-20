import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadBlueprintsForUser, loadImportableValidations } from "@/lib/blueprint/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { BlueprintHubClient } from "@/components/blueprint/BlueprintHubClient";

interface TechnicalBlueprintHubPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function TechnicalBlueprintHubPage({
  searchParams,
}: TechnicalBlueprintHubPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fblueprint");

  const [params, bpRes, validations] = await Promise.all([
    searchParams,
    loadBlueprintsForUser(user.id),
    loadImportableValidations(user.id),
  ]);
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const initialTab =
    params.tab === "new" ? "new" : params.tab === "saved" ? "saved" : bpRes.records.length > 0 ? "saved" : "new";

  return (
    <AppShell pageTitle="Technical Blueprint" userName={displayName} userEmail={user.email}>
      <BlueprintHubClient
        initialBlueprints={bpRes.records}
        validations={validations}
        missingTables={bpRes.missingTables}
        initialTab={initialTab}
      />
    </AppShell>
  );
}
