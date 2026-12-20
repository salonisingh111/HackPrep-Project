import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { mapValidationToBlueprintContext } from "@/lib/blueprint/mappers";
import { EMPTY_BLUEPRINT_CONTEXT } from "@/lib/blueprint/types";
import { countBlueprintsForUser } from "@/lib/blueprint/server";
import { loadValidationById } from "@/lib/project-validator/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { BlueprintNewClient } from "@/components/blueprint/BlueprintNewClient";

interface NewBlueprintPageProps {
  searchParams: Promise<{ from?: string }>;
}

export default async function NewBlueprintPage({ searchParams }: NewBlueprintPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fblueprint%2Fnew");

  const [params, savedCount] = await Promise.all([
    searchParams,
    countBlueprintsForUser(user.id),
  ]);
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  let initialContext = EMPTY_BLUEPRINT_CONTEXT;
  let isImported = false;
  let importError: string | null = null;

  if (params.from) {
    try {
      const valRes = await loadValidationById(user.id, params.from);
      if (valRes.record) {
        initialContext = mapValidationToBlueprintContext(valRes.record);
        isImported = true;
      } else if (valRes.errorType && valRes.errorType !== "not_found") {
        importError = valRes.errorMessage ?? "Unable to load validation details from Supabase.";
      }
    } catch {
      importError = "Unexpected error while loading your validation report.";
    }
  }

  return (
    <AppShell pageTitle="Create Technical Blueprint" userName={displayName} userEmail={user.email}>
      <BlueprintNewClient
        initialContext={initialContext}
        isImported={isImported}
        fromValidationId={params.from ?? null}
        importError={importError}
        savedCount={savedCount}
      />
    </AppShell>
  );
}
