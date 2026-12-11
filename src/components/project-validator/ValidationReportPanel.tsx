"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, Clock, FolderPlus, Loader2, ShieldAlert } from "lucide-react";
import type { ProjectValidationReport, ProjectValidatorInput } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ValidationReportDetails } from "./ValidationReportDetails";

interface ValidationReportPanelProps {
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  isPersisted: boolean;
  isCreatingWorkspace: boolean;
  workspaceError: string | null;
  onContinueToBlueprint: () => void;
  onCreateWorkspace: () => void;
}

function verdictStyle(verdict: ProjectValidationReport["verdict"]): string {
  if (verdict === "Strong Fit") return "border-accent-primary/40 bg-accent-soft text-accent-primary";
  if (verdict === "Viable with Adjustments") {
    return "border-warning-border bg-warning-bg text-warning-text";
  }
  return "border-danger-border bg-danger-bg text-danger-text";
}

export function ValidationReportPanel({
  input,
  report,
  isPersisted,
  isCreatingWorkspace,
  workspaceError,
  onContinueToBlueprint,
  onCreateWorkspace,
}: ValidationReportPanelProps) {
  return (
    <section
      id="validation-report"
      aria-labelledby="validation-report-heading"
      className="hp-fade-up mx-auto max-w-[820px] space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-main pb-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
            Validation Report · {input.projectName}
          </p>
          <h2 id="validation-report-heading" className="text-xl font-bold text-text-main">
            {report.verdict}
          </h2>
          <p className="text-sm leading-relaxed text-text-secondary">{report.verdictSummary}</p>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
            verdictStyle(report.verdict)
          )}
        >
          {report.verdict === "Strong Fit" ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : report.verdict === "Viable with Adjustments" ? (
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {report.verdict}
        </span>
      </div>

      {!isPersisted && (
        <p className="rounded-xl border border-border-main bg-bg-secondary px-4 py-2.5 text-xs text-text-secondary">
          Report generated and cached for this session. Run <code className="font-mono">0008_project_validator.sql</code> in Supabase SQL Editor to persist validation history across logins.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs">
          <p className="inline-flex items-center gap-1.5 font-bold text-text-main">
            <Clock className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            Timeline Fit ({input.developmentTime})
          </p>
          <p className="mt-2 leading-relaxed text-text-secondary">{report.timeAssessment}</p>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs">
          <p className="font-bold text-text-main">Team Split ({input.teamSize})</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-text-secondary">
            {report.teamRoleSplit.map((role) => (
              <li key={role}>{role}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs">
          <p className="font-bold text-text-main">Stack Fit ({input.preferredStack})</p>
          <p className="mt-2 leading-relaxed text-text-secondary">{report.stackFit}</p>
        </div>
      </div>

      <ValidationReportDetails report={report} />

      {workspaceError && (
        <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">
          {workspaceError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-5">
        <p className="text-[11px] text-text-muted">AI-generated engineering assessment, not verified facts.</p>

        <div className="flex flex-wrap gap-2.5">
          <Button type="button" variant="secondary" onClick={onContinueToBlueprint}>
            Continue to Technical Blueprint
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button type="button" disabled={isCreatingWorkspace} onClick={onCreateWorkspace}>
            {isCreatingWorkspace ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating Workspace...
              </>
            ) : (
              <>
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                Create Project Workspace
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
