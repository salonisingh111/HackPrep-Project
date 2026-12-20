"use client";

import {
  type DiscoveryHistoryItem,
  type IdeaDiscoveryBrief,
  isStepOneValid,
  isStepTwoValid,
  type SavedDiscoveryIdeaRecord,
} from "@/lib/idea-discovery/types";
import { DeleteIdeaDialog } from "./DeleteIdeaDialog";
import { DiscoveryPageBackdrop } from "./DiscoveryPageBackdrop";
import { DiscoveryStepper } from "./DiscoveryStepper";
import { DiscoveryWizardHeader } from "./DiscoveryWizardHeader";
import { RecentGenerationsPanel } from "./RecentGenerationsPanel";
import { SavedDiscoveryIdeasView } from "./SavedDiscoveryIdeasView";
import { useDiscoveryWizard } from "./useDiscoveryWizard";
import { WizardStepDomain } from "./WizardStepDomain";
import { WizardStepRules } from "./WizardStepRules";
import { WizardStepTeam } from "./WizardStepTeam";

export { DISCOVERY_WIZARD_STORAGE_KEY } from "./useDiscoveryWizard";

interface IdeaDiscoveryWizardClientProps {
  initialStep: 1 | 2 | 3;
  initialBrief: IdeaDiscoveryBrief;
  initialSavedRecords: SavedDiscoveryIdeaRecord[];
  initialHistory: DiscoveryHistoryItem[];
  profileSkills: string[];
  teamSkillsByMember: { memberName: string; skills: string[] }[];
  missingTables?: string[];
  databaseError?: string | null;
}

export function IdeaDiscoveryWizardClient(props: IdeaDiscoveryWizardClientProps) {
  const wizard = useDiscoveryWizard(props);

  return (
    <div className="relative mx-auto max-w-[1180px] space-y-6">
      <DiscoveryPageBackdrop />
      <div className="relative z-10 space-y-6">
        <DiscoveryWizardHeader
          activeTab={wizard.activeTab}
          savedCount={wizard.savedRecords.length}
          historyCount={wizard.historyItems.length}
          draftStatus={wizard.draftStatus}
          onSelectTab={wizard.setActiveTab}
          onRetryDraftSave={wizard.retrySaveDraft}
          onReset={() => wizard.setIsResetDialogOpen(true)}
        />

        {props.missingTables && props.missingTables.length > 0 ? (
          <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
            <strong>Database setup required:</strong> Supabase tables ({props.missingTables.join(", ")}) are missing in your Supabase project. Run{" "}
            <code className="font-mono font-semibold">supabase/FULL_SETUP_SQL_EDITOR.sql</code> once in Supabase SQL Editor to persist saved ideas, drafts, and history.
          </div>
        ) : props.databaseError ? (
          <div role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">
            <strong>Database connection error:</strong> {props.databaseError}
          </div>
        ) : null}

        {wizard.activeTab === "saved" ? (
          <SavedDiscoveryIdeasView
            records={wizard.savedRecords}
            isLoading={wizard.isLoadingSaved}
            loadError={wizard.savedLoadError}
            onRetryLoad={wizard.reloadSavedIdeas}
            onRename={wizard.handleRenameSaved}
            onDelete={wizard.handleDeleteSaved}
            onStartDiscovery={() => wizard.setActiveTab("wizard")}
          />
        ) : wizard.activeTab === "history" ? (
          <RecentGenerationsPanel
            items={wizard.historyItems}
            onDeleteHistory={wizard.handleDeleteHistory}
            onStartDiscovery={() => wizard.setActiveTab("wizard")}
          />
        ) : (
          <div className="space-y-6">
            <DiscoveryStepper
              currentStep={wizard.step}
              canReachStep2={wizard.canReachStep2}
              canReachStep3={wizard.canReachStep3}
              onStepSelect={wizard.goStep}
            />
            <section className="mx-auto w-full max-w-[720px] rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
              {wizard.step === 1 && (
                <WizardStepDomain
                  brief={wizard.brief}
                  validationError={wizard.validationError}
                  onChange={wizard.updateBrief}
                  onNext={() => {
                    if (!isStepOneValid(wizard.brief)) {
                      wizard.setValidationError(wizard.brief.domain === "Other" ? "Please enter a custom domain name before continuing." : "Please select a project domain before continuing.");
                      return;
                    }
                    wizard.goStep(2);
                  }}
                />
              )}
              {wizard.step === 2 && (
                <WizardStepTeam
                  brief={wizard.brief}
                  profileSkills={props.profileSkills}
                  teamSkillsByMember={props.teamSkillsByMember}
                  validationError={wizard.validationError}
                  onChange={wizard.updateBrief}
                  onBack={() => wizard.goStep(1)}
                  onNext={() => {
                    if (!isStepTwoValid(wizard.brief)) {
                      wizard.setValidationError("Please specify your custom development duration before continuing.");
                      return;
                    }
                    wizard.goStep(3);
                  }}
                />
              )}
              {wizard.step === 3 && (
                <WizardStepRules
                  brief={wizard.brief}
                  canGenerate={wizard.canGenerate}
                  onChange={wizard.updateBrief}
                  onJumpToStep={wizard.goStep}
                  onBack={() => wizard.goStep(2)}
                  onGenerate={wizard.handleGenerate}
                />
              )}
            </section>
          </div>
        )}
      </div>

      <DeleteIdeaDialog
        ideaTitle={wizard.isResetDialogOpen ? "wizard draft" : null}
        isDeleting={wizard.isResetting}
        titleText="Reset Idea Discovery draft?"
        confirmLabel="Clear Draft & Reset"
        descriptionText="This will clear your saved wizard draft in Supabase and reset all 3 steps to defaults."
        onCancel={() => wizard.setIsResetDialogOpen(false)}
        onConfirm={() => void wizard.handleConfirmReset()}
      />
    </div>
  );
}
