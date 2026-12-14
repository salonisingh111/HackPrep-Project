"use client";

import { Download, Plus, RefreshCw } from "lucide-react";
import { isValidatorInputComplete } from "@/lib/project-validator/mappers";
import type {
  ImportableDiscoveryIdea,
  ProjectValidatorInput,
  SavedValidationRecord,
} from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { ImportIdeaModal } from "./ImportIdeaModal";
import { useProjectValidator } from "./useProjectValidator";
import { ValidationHistoryStrip } from "./ValidationHistoryStrip";
import { ValidationLoadingPanel } from "./ValidationLoadingPanel";
import { ValidationReportView } from "./ValidationReportView";
import { ValidatorFormCard } from "./ValidatorFormCard";
import { ValidatorRevalidatingView } from "./ValidatorRevalidatingView";
import { ValidatorWaveBackdrop } from "./ValidatorWaveBackdrop";

interface ProjectValidatorClientProps {
  initialInput: ProjectValidatorInput | null;
  initialRecord?: SavedValidationRecord | null;
  importableIdeas: ImportableDiscoveryIdea[];
  initialHistory: SavedValidationRecord[];
  profileSkills: string[];
}

export function ProjectValidatorClient({
  initialInput,
  initialRecord = null,
  importableIdeas,
  initialHistory,
  profileSkills,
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
        <header className="hp-report-enter flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Validator</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Test an idea against your real constraints before you build it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="button" variant="secondary" size="sm" onClick={() => state.setIsImportOpen(true)}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Import from Idea Discovery
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={state.handleNewProject}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New project idea
            </Button>
          </div>
        </header>

        {state.errorMsg && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">
            <span>{state.errorMsg}</span>
            <Button type="button" variant="secondary" size="sm" onClick={() => void state.runValidation(Boolean(state.report && state.activeRecordId))}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        )}

        {state.isSubmitting ? (
          state.report ? <ValidatorRevalidatingView /> : <ValidationLoadingPanel />
        ) : state.viewMode === "report" && state.report ? (
          <ValidationReportView
            input={state.input}
            report={state.report}
            revision={state.revision}
            status={state.status}
            updatedAt={state.updatedAt}
            diff={state.diff}
            resolvedFixes={state.resolvedFixes}
            hasDraftChanges={state.hasDraftChanges}
            isHighlighted={state.isHighlighted}
            isSavingReport={state.isSavingReport}
            isRevalidating={state.isSubmitting}
            toastMessage={state.toastMessage}
            onEditDetails={() => state.setViewMode("input")}
            onToggleFix={state.handleToggleFix}
            onApplySingleFix={state.handleApplySingleFix}
            onSaveReport={() => void state.handleSaveReport()}
            onRevalidate={() => void state.runValidation(true)}
            onContinueToBlueprint={state.continueToBlueprint}
          />
        ) : (
          <ValidatorFormCard
            input={state.input}
            profileSkills={profileSkills}
            isSubmitting={state.isSubmitting}
            canSubmit={isValidatorInputComplete(state.input)}
            onChangeField={state.handleFieldChange}
            onSubmit={(e) => { e.preventDefault(); void state.runValidation(Boolean(state.activeRecordId)); }}
            nameInputRef={state.nameRef}
          />
        )}

        {!state.isSubmitting && state.viewMode === "input" && (
          <ValidationHistoryStrip
            records={state.history}
            activeRecordId={state.activeRecordId}
            deletingId={state.deletingId}
            onLoadRecord={state.loadSavedRecord}
            onDeleteRecord={(id) => void state.handleDeleteRecord(id)}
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
