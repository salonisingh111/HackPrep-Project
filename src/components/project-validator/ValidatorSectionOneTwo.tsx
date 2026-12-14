"use client";

import type {
  FeasibilityFactorName,
  FeasibilityStatus,
  ProjectValidationReport,
} from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { useInViewOnce } from "./useInViewOnce";

const FACTOR_LABELS: Record<FeasibilityFactorName, string> = {
  time: "Development Time",
  team_size: "Team Size",
  complexity: "Technical Complexity",
  resources: "Resources & Budget",
  dependencies: "External Dependencies",
  limitations: "Platform Limitations",
};

function feasibilityBadge(status: FeasibilityStatus): string {
  if (status === "workable") return "border-accent-primary/40 bg-accent-soft text-accent-primary";
  if (status === "tight") return "border-warning-border bg-warning-bg text-warning-text";
  return "border-danger-border bg-danger-bg text-danger-text";
}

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
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">
            1
          </span>
          <h3 id="sec-1-heading" className="text-base font-bold text-text-main">
            Idea Analysis
          </h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3 text-xs">
          {[
            { label: "Problem clarity", body: report.idea_analysis.problem_clarity },
            { label: "Target users", body: report.idea_analysis.target_users },
            { label: "Solution fit", body: report.idea_analysis.solution_fit },
          ].map((card, idx) => (
            <div
              key={card.label}
              className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xs"
              style={{ transitionDelay: `${idx * 60}ms` }}
            >
              <p className="font-semibold text-text-main">{card.label}</p>
              <p className="mt-1 leading-relaxed text-text-secondary">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-accent-primary">Strengths</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {report.idea_analysis.strengths.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-warning-text">Weaknesses</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {report.idea_analysis.weaknesses.map((w) => <li key={w}>{w}</li>)}
            </ul>
          </div>
        </div>

        {report.idea_analysis.missing_information.length > 0 && (
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4 text-xs">
            <p className="font-semibold text-text-main">Missing information</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-text-secondary">
              {report.idea_analysis.missing_information.map((m) => <li key={m}>{m}</li>)}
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
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">
            2
          </span>
          <h3 id="sec-2-heading" className="text-base font-bold text-text-main">
            Feasibility Assessment
          </h3>
        </div>

        <ul className="grid gap-3 md:grid-cols-2">
          {report.feasibility.map((item, idx) => (
            <li
              key={item.factor}
              className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xs"
              style={{ transitionDelay: `${idx * 60}ms` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-text-main">{FACTOR_LABELS[item.factor]}</span>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize",
                    feasibilityBadge(item.status)
                  )}
                >
                  {item.status.replace("_", " ")}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-text-secondary">{item.explanation}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
