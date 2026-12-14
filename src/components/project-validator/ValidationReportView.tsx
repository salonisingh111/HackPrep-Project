"use client";

import * as React from "react";
import type { StructuredRevisionDiff } from "@/lib/project-validator/diff";
import { extractChecklistItems } from "@/lib/project-validator/mappers";
import type {
  ProjectValidationReport,
  ProjectValidatorInput,
  ValidationStatus,
} from "@/lib/project-validator/types";
import { BlueprintConfirmModal } from "./BlueprintConfirmModal";
import { ValidatorActionBar } from "./ValidatorActionBar";
import { ValidatorBriefStrip } from "./ValidatorBriefStrip";
import { ValidatorBuildPlan } from "./ValidatorBuildPlan";
import { ValidatorFixChecklist } from "./ValidatorFixChecklist";
import { ValidatorSectionFiveSix } from "./ValidatorSectionFiveSix";
import { ValidatorSectionIndex } from "./ValidatorSectionIndex";
import { ValidatorSectionOneTwo } from "./ValidatorSectionOneTwo";
import { ValidatorSectionThreeFour } from "./ValidatorSectionThreeFour";
import { ValidatorToast } from "./ValidatorToast";
import { ValidatorVerdictPanel } from "./ValidatorVerdictPanel";
import { ValidatorWorkflowStrip } from "./ValidatorWorkflowStrip";

interface ValidationReportViewProps {
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  revision: number;
  status: ValidationStatus;
  updatedAt: string;
  diff: StructuredRevisionDiff | null;
  resolvedFixes: string[];
  hasDraftChanges: boolean;
  isHighlighted: boolean;
  isSavingReport: boolean;
  isRevalidating: boolean;
  toastMessage: string | null;
  onEditDetails: () => void;
  onToggleFix: (fixText: string) => void;
  onApplySingleFix: (fixText: string) => void;
  onSaveReport: () => void;
  onRevalidate: () => void;
  onContinueToBlueprint: () => void;
}

export function ValidationReportView(props: ValidationReportViewProps) {
  const [hasInteracted, setHasInteracted] = React.useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    if (hasInteracted) return;
    const stopPulse = () => setHasInteracted(true);
    window.addEventListener("pointerdown", stopPulse, { once: true });
    window.addEventListener("keydown", stopPulse, { once: true });
    return () => {
      window.removeEventListener("pointerdown", stopPulse);
      window.removeEventListener("keydown", stopPulse);
    };
  }, [hasInteracted]);

  const checklistItems = React.useMemo(() => extractChecklistItems(props.report), [props.report]);
  const resolvedSet = new Set(props.resolvedFixes);
  const openFixCount = checklistItems.filter((item) => !resolvedSet.has(item)).length;
  const hasLevelOneCheck = props.report.readiness_checks.some((c) => c.level === 1);

  return (
    <div id="validation-report" className="mx-auto max-w-[1160px] space-y-6">
      <ValidatorWorkflowStrip hasFixesDone={openFixCount === 0} />

      <ValidatorBriefStrip
        input={props.input}
        revision={props.revision}
        status={props.status}
        updatedAt={props.updatedAt}
        diff={props.diff}
        isHighlighted={props.isHighlighted}
        onEditDetails={props.onEditDetails}
      />

      <ValidatorVerdictPanel report={props.report} />

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <ValidatorSectionIndex />

        <div className="min-w-0 space-y-6">
          <ValidatorFixChecklist
            report={props.report}
            resolvedFixes={props.resolvedFixes}
            isHighlighted={props.isHighlighted}
            onToggleFix={props.onToggleFix}
            onApplySingleFix={props.onApplySingleFix}
          />
          <ValidatorSectionOneTwo
            report={props.report}
            isHighlighted={props.isHighlighted && Boolean(props.diff?.readinessChanges.length)}
          />
          <ValidatorSectionThreeFour
            report={props.report}
            isFeaturesHighlighted={props.isHighlighted && Boolean(props.diff?.featureChanges.length)}
          />
          <ValidatorSectionFiveSix
            report={props.report}
            isRisksHighlighted={props.isHighlighted && Boolean(props.diff?.riskChanges.length)}
          />
          <ValidatorBuildPlan phases={props.report.build_plan} />
        </div>
      </div>

      <ValidatorActionBar
        status={props.status}
        hasDraftChanges={props.hasDraftChanges}
        isSavingReport={props.isSavingReport}
        isRevalidating={props.isRevalidating}
        isPulsing={!hasInteracted}
        onSaveReport={props.onSaveReport}
        onRevalidate={props.onRevalidate}
        onContinueClick={() =>
          openFixCount > 0 || hasLevelOneCheck ? setIsConfirmOpen(true) : props.onContinueToBlueprint()
        }
      />

      <ValidatorToast message={props.toastMessage} />

      <BlueprintConfirmModal
        isOpen={isConfirmOpen}
        openFixCount={openFixCount}
        onReviewFixes={() => {
          setIsConfirmOpen(false);
          document.getElementById("fix-checklist")?.scrollIntoView({ behavior: "smooth" });
        }}
        onConfirmContinue={() => {
          setIsConfirmOpen(false);
          props.onContinueToBlueprint();
        }}
      />
    </div>
  );
}
