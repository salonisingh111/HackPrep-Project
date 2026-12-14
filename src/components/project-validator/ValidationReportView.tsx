"use client";

import { ArrowRight, BookmarkCheck, Check, Loader2, RefreshCw } from "lucide-react";
import type {
  ProjectValidationReport,
  ProjectValidatorInput,
  ValidationRevisionEntry,
  ValidationStatus,
} from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { ValidatorAnalysisFeasibility } from "./ValidatorAnalysisFeasibility";
import { ValidatorBriefStrip } from "./ValidatorBriefStrip";
import { ValidatorFeaturesSkills } from "./ValidatorFeaturesSkills";
import { ValidatorFixChecklist } from "./ValidatorFixChecklist";
import { ValidatorRisksBuildPlan } from "./ValidatorRisksBuildPlan";
import { ValidatorVerdictPanel } from "./ValidatorVerdictPanel";
import { ValidatorWorkflowStrip } from "./ValidatorWorkflowStrip";

interface ValidationReportViewProps {
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  revision: number;
  status: ValidationStatus;
  revisions: ValidationRevisionEntry[];
  isPersisted: boolean;
  isSavingReport: boolean;
  isRevalidating: boolean;
  saveFeedback: string | null;
  onEditDetails: () => void;
  onApplyToIdea: (selectedFixes: string[]) => void;
  onSaveReport: () => void;
  onRevalidate: () => void;
  onContinueToBlueprint: () => void;
}

export function ValidationReportView({
  input,
  report,
  revision,
  status,
  revisions,
  isPersisted,
  isSavingReport,
  isRevalidating,
  saveFeedback,
  onEditDetails,
  onApplyToIdea,
  onSaveReport,
  onRevalidate,
  onContinueToBlueprint,
}: ValidationReportViewProps) {
  return (
    <div id="validation-report" className="mx-auto max-w-[1160px] space-y-6">
      <ValidatorWorkflowStrip onContinueToBlueprint={onContinueToBlueprint} />

      {!isPersisted && (
        <p className="rounded-xl border border-warning-border bg-warning-bg px-4 py-2.5 text-xs text-warning-text">
          Validation generated for this session. Run <code className="font-mono">0008_project_validator.sql</code> in Supabase SQL Editor to persist saved reports and revisions across logins.
        </p>
      )}

      <ValidatorBriefStrip
        input={input}
        revision={revision}
        status={status}
        revisions={revisions}
        onEditDetails={onEditDetails}
      />

      <ValidatorVerdictPanel report={report} />

      <ValidatorFixChecklist
        report={report}
        isRevalidating={isRevalidating}
        onApplyToIdea={onApplyToIdea}
        onRevalidateWithChanges={onRevalidate}
      />

      <ValidatorAnalysisFeasibility report={report} />
      <ValidatorFeaturesSkills report={report} />
      <ValidatorRisksBuildPlan report={report} />

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-6 py-4 shadow-[var(--shadow-card)]">
        <div className="space-y-0.5">
          <p className="text-xs font-medium text-text-secondary">
            AI guidance, not verified fact. Review assumptions before starting development.
          </p>
          {saveFeedback && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {saveFeedback}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            disabled={isSavingReport || status === "saved"}
            onClick={onSaveReport}
          >
            {isSavingReport ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              <>
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                {status === "saved" ? "Report Saved" : "Save report"}
              </>
            )}
          </Button>

          <Button type="button" variant="secondary" disabled={isRevalidating} onClick={onRevalidate}>
            {isRevalidating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Revalidating...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Revalidate
              </>
            )}
          </Button>

          <Button type="button" onClick={onContinueToBlueprint}>
            Continue to Technical Blueprint
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
