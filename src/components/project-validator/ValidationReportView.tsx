"use client";

import * as React from "react";
import type { StructuredRevisionDiff } from "@/lib/project-validator/diff";
import { getCriticalOpenFixCount } from "@/lib/project-validator/mappers";
import type {
  ProjectValidationReport,
  ProjectValidatorInput,
  ValidationRevisionEntry,
  ValidationStatus,
  ValidatorFixItem,
} from "@/lib/project-validator/types";
import { BlueprintTransitionModals } from "./BlueprintTransitionModals";
import { JudgingCriteriaSection } from "./JudgingCriteriaSection";
import { ReportExportBar } from "./ReportExportBar";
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

export interface TransitionControls {
  triggerBtnRef: React.RefObject<HTMLButtonElement | null>;
  isLoaderOpen: boolean;
  isTransitioning: boolean;
  stageText: string;
  isSlow: boolean;
  errorMsg: string | null;
  isUnsavedPromptOpen: boolean;
  setIsUnsavedPromptOpen: (open: boolean) => void;
  requestContinue: () => void;
  executeTransition: (shouldSaveDraft: boolean) => Promise<void>;
  cancelTransition: () => void;
  retryTransition: () => void;
  dismissError: () => void;
}

interface ValidationReportViewProps {
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  latestRevision: number;
  viewedRevision: number;
  revisions: ValidationRevisionEntry[];
  status: ValidationStatus;
  updatedAt: string;
  diff: StructuredRevisionDiff | null;
  showWhatChanged: boolean;
  resolvedFixes: string[];
  draftChangeCount: number;
  isHighlighted: boolean;
  isSavingReport: boolean;
  isRevalidating: boolean;
  toastMessage: string | null;
  undoBannerText: string | null;
  transition: TransitionControls;
  onSelectRevision: (rev: number) => void;
  onDismissWhatChanged: () => void;
  onEditDetails: (focusField?: keyof ProjectValidatorInput) => void;
  onToggleFix: (title: string) => void;
  onApplyActionFix: (item: ValidatorFixItem) => void;
  onSaveMissingInfoFix: (item: ValidatorFixItem, value: string) => void;
  onUndoLastFix: () => void;
  onMoveFeatureToOptional: (title: string) => void;
  onSaveTeamSkills: (skills: string[]) => void;
  onSaveReport: () => void;
  onRevalidate: () => void;
  onShowToast: (msg: string) => void;
}

export function ValidationReportView(props: ValidationReportViewProps) {
  const [hasInteracted, setHasInteracted] = React.useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    if (hasInteracted) return;
    const stop = () => setHasInteracted(true);
    window.addEventListener("pointerdown", stop, { once: true });
    window.addEventListener("keydown", stop, { once: true });
    return () => { window.removeEventListener("pointerdown", stop); window.removeEventListener("keydown", stop); };
  }, [hasInteracted]);

  const isReadOnly = props.viewedRevision !== props.latestRevision;
  const criticalOpen = getCriticalOpenFixCount(props.report.fix_items, props.resolvedFixes);
  const openFixCount = props.report.fix_items.filter((f) => !props.resolvedFixes.includes(f.title)).length;
  const hasJudging = props.report.judging_criteria_check.length > 0 && Boolean(props.input.judgingCriteria.trim());
  const { transition } = props;

  return (
    <div id="validation-report" className="mx-auto max-w-[1160px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ValidatorWorkflowStrip hasFixesDone={openFixCount === 0} />
        <ReportExportBar input={props.input} report={props.report} revision={props.viewedRevision} onNotify={props.onShowToast} />
      </div>
      <ValidatorBriefStrip
        input={props.input} latestRevision={props.latestRevision} viewedRevision={props.viewedRevision}
        revisions={props.revisions} status={props.status} updatedAt={props.updatedAt} diff={props.diff}
        showWhatChanged={props.showWhatChanged} isHighlighted={props.isHighlighted}
        onSelectRevision={props.onSelectRevision} onDismissWhatChanged={props.onDismissWhatChanged} onEditDetails={props.onEditDetails}
      />
      <ValidatorVerdictPanel report={props.report} changedChecks={props.diff?.changedCheckNames} />
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <ValidatorSectionIndex hasJudgingCriteria={hasJudging} />
        <div className="min-w-0 space-y-6">
          <ValidatorFixChecklist
            items={props.report.fix_items} input={props.input} resolvedFixes={props.resolvedFixes}
            isReadOnly={isReadOnly} undoBannerText={props.undoBannerText} onUndoLastFix={props.onUndoLastFix}
            onToggleFix={props.onToggleFix} onApplyActionFix={props.onApplyActionFix} onSaveMissingInfoFix={props.onSaveMissingInfoFix}
          />
          <ValidatorSectionOneTwo report={props.report} isHighlighted={props.isHighlighted && Boolean(props.diff?.readinessMoved.length)} />
          <ValidatorSectionThreeFour
            report={props.report} enteredTeamSkills={props.input.teamSkills} isReadOnly={isReadOnly}
            isFeaturesHighlighted={props.isHighlighted && Boolean(props.diff?.featuresChanged.length)}
            onMoveFeatureToOptional={props.onMoveFeatureToOptional} onSaveTeamSkills={props.onSaveTeamSkills}
          />
          <ValidatorSectionFiveSix report={props.report} isRisksHighlighted={props.isHighlighted && Boolean(props.diff?.risksChanged.length)} />
          {hasJudging && <JudgingCriteriaSection items={props.report.judging_criteria_check} />}
          <ValidatorBuildPlan developmentTime={props.input.developmentTime} phases={props.report.build_plan} />
        </div>
      </div>
      <ValidatorActionBar
        status={props.status} updatedAt={props.updatedAt} draftChangeCount={props.draftChangeCount}
        isReadOnly={isReadOnly} isSavingReport={props.isSavingReport} isRevalidating={props.isRevalidating}
        isTransitioning={transition.isTransitioning} isPulsing={!hasInteracted && openFixCount === 0}
        continueBtnRef={transition.triggerBtnRef} onSaveReport={props.onSaveReport} onRevalidate={props.onRevalidate}
        onContinueClick={() => { if (!transition.isTransitioning) { if (criticalOpen > 0) setIsConfirmOpen(true); else transition.requestContinue(); } }}
      />
      <BlueprintTransitionModals
        isConfirmOpen={isConfirmOpen} criticalOpen={criticalOpen} openFixCount={openFixCount}
        draftChangeCount={props.draftChangeCount} transition={transition}
        onCloseConfirm={() => setIsConfirmOpen(false)}
        onReviewFixes={() => { setIsConfirmOpen(false); document.getElementById("fix-checklist-heading")?.scrollIntoView({ behavior: "smooth" }); }}
        onConfirmContinue={() => { setIsConfirmOpen(false); transition.requestContinue(); }}
      />
      <ValidatorToast message={props.toastMessage} />
    </div>
  );
}
