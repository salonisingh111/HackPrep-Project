import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { mapValidationToBlueprintContext } from "@/lib/blueprint/mappers";
import { EMPTY_BLUEPRINT_CONTEXT } from "@/lib/blueprint/types";
import { loadValidationById } from "@/lib/project-validator/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { BlueprintNewClient } from "@/components/blueprint/BlueprintNewClient";

interface NewBlueprintPageProps {
  searchParams: Promise<{ from?: string }>;
}

export default async function NewBlueprintPage({ searchParams }: NewBlueprintPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fblueprint%2Fnew");

  const params = await searchParams;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  let initialContext = EMPTY_BLUEPRINT_CONTEXT;
  let isImported = false;

  if (params.from) {
    const valRes = await loadValidationById(user.id, params.from);
    if (valRes.record) {
      initialContext = mapValidationToBlueprintContext(valRes.record);
      isImported = true;
    }
  }

  return (
    <AppShell pageTitle="Create Technical Blueprint" userName={displayName} userEmail={user.email}>
      <BlueprintNewClient initialContext={initialContext} isImported={isImported} />
    </AppShell>
  );
}
