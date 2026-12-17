"use client";

import { AlertTriangle, Check, Minus } from "lucide-react";
import type { FeasibilityFactor, ProjectValidationReport } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { STATUS_VISUAL_MAP, toneFromFeasibilityStatus } from "./status-styles";
import { useInViewOnce } from "./useInViewOnce";

const FACTOR_LABELS: Record<FeasibilityFactor, string> = {
  time: "Development Time",
  team_size: "Team Size",
  complexity: "Technical Complexity",
  resources: "Resources & Budget",
  dependencies: "External Dependencies",
  limitations: "Platform Limitations",
};

const FEASIBILITY_TEXT: Record<"workable" | "tight" | "needs_attention", string> = {
  workable: "Workable",
  tight: "Tight",
  needs_attention: "Needs attention",
};

export function ValidatorSectionOneTwo({
  report,
  isHighlighted = false,
}: {
  report: ProjectValidationReport;
  isHighlighted?: boolean;
}) {
  const sec1 = useInViewOnce<HTMLElement>(0.15);
  const sec2 = useInViewOnce<HTMLElement>(0.15);

  return (
    <>
      <section
        id="sec-idea-analysis"
        ref={sec1.ref}
        data-visible={sec1.isVisible}
        aria-labelledby="sec-1-heading"
        className="hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">1</span>
          <h3 id="sec-1-heading" className="text-base font-bold text-text-main">Idea Analysis</h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          {[
            { label: "Problem clarity", body: report.idea_analysis.problem_clarity },
            { label: "Target users", body: report.idea_analysis.target_users },
            { label: "Solution fit", body: report.idea_analysis.solution_fit },
          ].map((card) => (
            <div key={card.label} className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
              <p className="font-semibold text-text-main">{card.label}</p>
              <p className="mt-1 leading-relaxed text-text-secondary">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
            <p className={cn("font-semibold", STATUS_VISUAL_MAP.ready.headingClass)}>Strengths</p>
            <ul className="mt-2 space-y-1.5 text-text-main">
              {report.idea_analysis.strengths.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-danger-border/60 bg-danger-bg/40 p-4">
            <p className={cn("font-semibold", STATUS_VISUAL_MAP.blocked.headingClass)}>Weaknesses</p>
            <ul className="mt-2 space-y-1.5 text-text-main">
              {report.idea_analysis.weaknesses.map((w) => (
                <li key={w} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-text" aria-hidden="true" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {report.idea_analysis.missing_information.length > 0 && (
          <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs">
            <p className="font-semibold text-text-secondary">Missing information</p>
            <ul className="mt-1.5 space-y-1 text-text-secondary">
              {report.idea_analysis.missing_information.map((m) => (
                <li key={m} className="flex items-start gap-2">
                  <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section
        id="sec-feasibility"
        ref={sec2.ref}
        data-visible={sec2.isVisible}
        aria-labelledby="sec-2-heading"
        className={cn(
          "hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
          isHighlighted && "hp-changed-flash"
        )}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">2</span>
          <h3 id="sec-2-heading" className="text-base font-bold text-text-main">Feasibility Assessment</h3>
        </div>

        <ul className="grid gap-3 md:grid-cols-2">
          {report.feasibility.map((item) => {
            const visual = STATUS_VISUAL_MAP[toneFromFeasibilityStatus(item.status)];
            const StatusIcon = visual.icon;
            return (
              <li key={item.factor} className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text-main">{FACTOR_LABELS[item.factor]}</span>
                  <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", visual.badgeClass)}>
                    <StatusIcon className="h-3 w-3" aria-hidden="true" />
                    {FEASIBILITY_TEXT[item.status]}
                  </span>
                </div>
                <p className="mt-1.5 leading-relaxed text-text-secondary">{item.explanation}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
