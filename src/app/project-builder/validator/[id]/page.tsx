import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  loadImportableDiscoveryIdeas,
  loadUserProfileSkillsArray,
  loadValidationById,
  loadValidationHistory,
} from "@/lib/project-validator/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { ProjectValidatorClient } from "@/components/project-validator/ProjectValidatorClient";
import { ValidatorRecordErrorState } from "@/components/project-validator/ValidatorRecordErrorState";

interface ValidatorReportPageProps {
  params: Promise<{ id: string }>;
}

export default async function ValidatorReportByIdPage({ params }: ValidatorReportPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fvalidator");

  const { id } = await params;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  const [byIdRes, importableIdeas, historyRes, profileSkills] = await Promise.all([
    loadValidationById(user.id, id),
    loadImportableDiscoveryIdeas(user.id),
    loadValidationHistory(user.id),
    loadUserProfileSkillsArray(user.id),
  ]);

  return (
    <AppShell pageTitle="Project Validator" userName={displayName} userEmail={user.email}>
      {byIdRes.record ? (
        <ProjectValidatorClient
          initialInput={byIdRes.record.input}
          initialRecord={byIdRes.record}
          importableIdeas={importableIdeas}
          initialHistory={historyRes.records}
          profileSkills={profileSkills}
          missingTables={historyRes.missingTables ?? []}
        />
      ) : (
        <ValidatorRecordErrorState
          errorType={byIdRes.errorType ?? "not_found"}
          message={byIdRes.errorMessage ?? "This validation report could not be found."}
        />
      )}
    </AppShell>
  );
}
