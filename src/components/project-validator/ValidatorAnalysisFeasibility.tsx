import type {
  FeasibilityFactorName,
  FeasibilityStatus,
  ProjectValidationReport,
} from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";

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

export function ValidatorAnalysisFeasibility({ report }: { report: ProjectValidationReport }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section
        aria-labelledby="idea-analysis-heading"
        className="hp-fade-up hp-stagger-3 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <h3 id="idea-analysis-heading" className="text-base font-bold text-text-main">
          1. Idea Analysis
        </h3>

        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
            <p className="font-semibold text-text-main">Problem clarity</p>
            <p className="mt-1 leading-relaxed text-text-secondary">{report.idea_analysis.problem_clarity}</p>
          </div>
          <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
            <p className="font-semibold text-text-main">Target users</p>
            <p className="mt-1 leading-relaxed text-text-secondary">{report.idea_analysis.target_users}</p>
          </div>
          <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
            <p className="font-semibold text-text-main">Solution fit</p>
            <p className="mt-1 leading-relaxed text-text-secondary">{report.idea_analysis.solution_fit}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div>
            <p className="font-semibold text-accent-primary">Strengths</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {report.idea_analysis.strengths.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-warning-text">Weaknesses</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {report.idea_analysis.weaknesses.map((w) => <li key={w}>{w}</li>)}
            </ul>
          </div>
        </div>

        {report.idea_analysis.missing_information.length > 0 && (
          <div className="text-xs">
            <p className="font-semibold text-text-main">Missing information</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-text-secondary">
              {report.idea_analysis.missing_information.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </div>
        )}
      </section>

      <section
        aria-labelledby="feasibility-heading"
        className="hp-fade-up hp-stagger-3 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <h3 id="feasibility-heading" className="text-base font-bold text-text-main">
          2. Feasibility Breakdown
        </h3>

        <ul className="space-y-2.5">
          {report.feasibility.map((item) => (
            <li
              key={item.factor}
              className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 text-xs"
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
    </div>
  );
}
