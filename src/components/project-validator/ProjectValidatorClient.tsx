"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { isValidatorInputComplete } from "@/lib/project-validator/mappers";
import type {
  ImportableDiscoveryIdea,
  ProjectValidatorInput,
  SavedValidationRecord,
} from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { ImportIdeaModal } from "./ImportIdeaModal";
import { SavedReportsTab } from "./SavedReportsTab";
import { useProjectValidator } from "./useProjectValidator";
import { ValidationLoadingPanel } from "./ValidationLoadingPanel";
import { ValidationReportView } from "./ValidationReportView";
import { ValidatorFormCard } from "./ValidatorFormCard";
import { ValidatorPageHeader } from "./ValidatorPageHeader";
import { ValidatorRevalidatingView } from "./ValidatorRevalidatingView";
import { ValidatorWaveBackdrop } from "./ValidatorWaveBackdrop";

interface ProjectValidatorClientProps {
  initialInput: ProjectValidatorInput | null;
  initialRecord?: SavedValidationRecord | null;
  importableIdeas: ImportableDiscoveryIdea[];
  initialHistory: SavedValidationRecord[];
  profileSkills: string[];
  missingTables?: string[];
}

export function ProjectValidatorClient({
  initialInput,
  initialRecord = null,
  importableIdeas,
  initialHistory,
  profileSkills,
  missingTables = [],
}: ProjectValidatorClientProps) {
  const state = useProjectValidator({
    initialInput,
    initialRecord,
    serverImportableIdeas: importableIdeas,
    initialHistory,
  });

  return (
    <div className="relative min-h-[calc(100vh-8rem)] pb-12">
      <ValidatorWaveBackdrop />
      <div className="relative z-10 mx-auto max-w-[1160px] space-y-6">
        <ValidatorPageHeader
          activeTab={state.activeTab}
          savedCount={state.history.length}
          onSelectTab={state.setActiveTab}
          onOpenImport={() => state.setIsImportOpen(true)}
          onNewProject={state.handleNewProject}
        />

        {missingTables.length > 0 && (
          <div role="alert" className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text">
            <strong>Database setup required:</strong> Run <code className="font-mono font-semibold">supabase/FULL_SETUP_SQL_EDITOR.sql</code> in Supabase SQL Editor so saved validation reports and revisions persist across sessions.
          </div>
        )}

        {state.draftChangeCount > 0 && state.viewMode === "report" && state.activeTab === "new" && (
          <div role="status" className="flex items-center gap-1.5 rounded-xl border border-warning-border bg-warning-bg px-4 py-2.5 text-xs font-medium text-warning-text">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            You have unsaved changes ({state.draftChangeCount} {state.draftChangeCount === 1 ? "field" : "fields"} edited since Revision {state.revision}).
          </div>
        )}

        {state.errorMsg && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">
            <span>{state.errorMsg}</span>
            <Button type="button" variant="secondary" size="sm" onClick={() => void state.runValidation(Boolean(state.report && state.activeRecordId))}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
            </Button>
          </div>
        )}

        {state.activeTab === "saved" ? (
          <SavedReportsTab
            records={state.history}
            deletingId={state.deletingId}
            onOpenRecord={state.loadSavedRecord}
            onRenameRecord={state.handleRenameRecord}
            onDeleteRecord={state.handleDeleteRecord}
            onStartNew={state.handleNewProject}
          />
        ) : state.isSubmitting ? (
          state.report ? <ValidatorRevalidatingView /> : <ValidationLoadingPanel />
        ) : state.viewMode === "report" && state.displayedReport ? (
          <ValidationReportView
            input={state.displayedInput}
            report={state.displayedReport}
            latestRevision={state.revision}
            viewedRevision={state.viewedRevision}
            revisions={state.revisions}
            status={state.status}
            updatedAt={state.updatedAt}
            diff={state.diff}
            showWhatChanged={state.showWhatChanged}
            resolvedFixes={state.resolvedFixes}
            draftChangeCount={state.draftChangeCount}
            isHighlighted={state.isHighlighted}
            isSavingReport={state.isSavingReport}
            isRevalidating={state.isSubmitting}
            toastMessage={state.toastMessage}
            undoBannerText={state.undoBannerText}
            onSelectRevision={state.setViewedRevision}
            onDismissWhatChanged={() => state.setShowWhatChanged(false)}
            onEditDetails={(field) => { state.setFocusField(field ?? null); state.setViewMode("input"); }}
            onToggleFix={state.handleToggleFix}
            onApplyActionFix={state.handleApplyActionFix}
            onSaveMissingInfoFix={state.handleSaveMissingInfoFix}
            onUndoLastFix={state.handleUndoLastFix}
            onMoveFeatureToOptional={state.handleMoveFeatureToOptional}
            onSaveTeamSkills={state.handleSaveTeamSkillsInline}
            onSaveReport={() => void state.handleSaveReport()}
            onRevalidate={() => void state.runValidation(true)}
            onContinueToBlueprint={state.continueToBlueprint}
            onShowToast={state.showToast}
          />
        ) : (
          <ValidatorFormCard
            input={state.input}
            profileSkills={profileSkills}
            isSubmitting={state.isSubmitting}
            canSubmit={isValidatorInputComplete(state.input)}
            focusField={state.focusField}
            onChangeField={state.handleFieldChange}
            onSubmit={() => void state.runValidation(Boolean(state.activeRecordId))}
            nameInputRef={state.nameRef}
          />
        )}
      </div>

      <ImportIdeaModal
        isOpen={state.isImportOpen}
        ideas={state.importableIdeas}
        onSelect={state.selectImportedIdea}
        onClose={() => state.setIsImportOpen(false)}
      />
    </div>
  );
}
