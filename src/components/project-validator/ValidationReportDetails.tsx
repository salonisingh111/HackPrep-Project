import { AlertTriangle, CheckCircle2, Layers, ShieldAlert, Target, Wrench } from "lucide-react";
import type { ProjectValidationReport, RiskLevel } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";

function badgeTone(level: RiskLevel): string {
  if (level === "High") return "border-danger-border bg-danger-bg text-danger-text";
  if (level === "Medium") return "border-warning-border bg-warning-bg text-warning-text";
  return "border-border-main bg-bg-card text-accent-primary";
}

export function ValidationReportDetails({ report }: { report: ProjectValidationReport }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-primary">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Must Build for MVP
          </p>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-text-main">
            {report.mustBuildMvp.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-secondary">
            <Layers className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
            Postpone to v2
          </p>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-text-secondary">
            {report.postponeToV2.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-main">
            <Wrench className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            Skill Gaps
          </p>
          {report.skillGaps.length > 0 ? (
            <ul className="space-y-2">
              {report.skillGaps.map((gap) => (
                <li key={gap.skill} className="rounded-lg border border-border-main bg-bg-card p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-text-main">{gap.skill}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", badgeTone(gap.priority))}>
                      {gap.priority}
                    </span>
                  </div>
                  <p className="mt-1 text-text-secondary">{gap.whyNeeded}</p>
                  <p className="mt-1 text-text-muted">Mitigation: {gap.mitigation}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-text-secondary">No major skill gaps detected for your stack.</p>
          )}
        </div>

        <div className="space-y-2.5 rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-main">
            <ShieldAlert className="h-3.5 w-3.5 text-warning-text" aria-hidden="true" />
            Technical Risks
          </p>
          <ul className="space-y-2">
            {report.technicalRisks.map((risk) => (
              <li key={risk.risk} className="rounded-lg border border-border-main bg-bg-card p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text-main">{risk.risk}</span>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", badgeTone(risk.impact))}>
                    {risk.impact}
                  </span>
                </div>
                <p className="mt-1 text-text-secondary">Mitigation: {risk.mitigation}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-main">
            <Target className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            Judging Alignment
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
            {report.judgingAlignment.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-main">
            <AlertTriangle className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            Actionable Next Steps
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-text-main">
            {report.actionableNextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
