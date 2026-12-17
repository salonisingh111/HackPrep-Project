import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadBlueprintsForUser, loadImportableValidations } from "@/lib/blueprint/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { BlueprintHubClient } from "@/components/blueprint/BlueprintHubClient";

export default async function TechnicalBlueprintHubPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fblueprint");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const [bpRes, validations] = await Promise.all([
    loadBlueprintsForUser(user.id),
    loadImportableValidations(user.id),
  ]);

  return (
    <AppShell pageTitle="Technical Blueprint" userName={displayName} userEmail={user.email}>
      <BlueprintHubClient
        initialBlueprints={bpRes.records}
        validations={validations}
        missingTables={bpRes.missingTables}
      />
    </AppShell>
  );
}
