import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadSavedDiscoveryIdeaById } from "@/lib/idea-discovery/server";
import { mapDiscoveryIdeaToInput } from "@/lib/project-validator/mappers";
import {
  loadImportableDiscoveryIdeas,
  loadUserProfileSkillsArray,
  loadValidationHistory,
} from "@/lib/project-validator/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { ProjectValidatorClient } from "@/components/project-validator/ProjectValidatorClient";

interface ValidatorPageProps {
  searchParams: Promise<{ ideaId?: string }>;
}

export default async function ProjectValidatorPage({ searchParams }: ValidatorPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fvalidator");

  const params = await searchParams;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  const [selectedRecord, importableIdeas, historyRes, profileSkills] = await Promise.all([
    params.ideaId ? loadSavedDiscoveryIdeaById(user.id, params.ideaId) : Promise.resolve(null),
    loadImportableDiscoveryIdeas(user.id),
    loadValidationHistory(user.id),
    loadUserProfileSkillsArray(user.id),
  ]);

  const initialInput = selectedRecord
    ? mapDiscoveryIdeaToInput(selectedRecord.idea, selectedRecord.id, undefined, selectedRecord.projectId ?? null)
    : null;

  return (
    <AppShell pageTitle="Project Validator" userName={displayName} userEmail={user.email}>
      <ProjectValidatorClient
        initialInput={initialInput}
        importableIdeas={importableIdeas}
        initialHistory={historyRes.records}
        profileSkills={profileSkills}
        missingTables={historyRes.missingTables ?? []}
      />
    </AppShell>
  );
}
