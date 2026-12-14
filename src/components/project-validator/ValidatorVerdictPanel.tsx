import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import type {
  ProjectValidationReport,
  ReadinessCheckName,
  ReadinessLevel,
} from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";

const CHECK_TITLES: Record<ReadinessCheckName, string> = {
  problem_clarity: "Problem Clarity",
  scope_fit: "Scope Fit",
  skill_readiness: "Skill Readiness",
  risk_control: "Risk Control",
};

function levelStyle(level: ReadinessLevel): string {
  if (level === 3) return "border-accent-primary/40 bg-accent-soft text-accent-primary";
  if (level === 2) return "border-warning-border bg-warning-bg text-warning-text";
  return "border-danger-border bg-danger-bg text-danger-text";
}

function levelBarColor(level: ReadinessLevel): string {
  if (level === 3) return "bg-accent-primary";
  if (level === 2) return "bg-warning-text";
  return "bg-danger-text";
}

export function ValidatorVerdictPanel({ report }: { report: ProjectValidationReport }) {
  const highlightCards = [
    { title: "What works", text: report.verdict.what_works },
    { title: "Fix first", text: report.verdict.fix_first },
    { title: "Build first", text: report.verdict.build_first },
    { title: "Avoid", text: report.verdict.avoid },
  ];

  return (
    <section
      aria-labelledby="verdict-panel-heading"
      className="hp-fade-up hp-stagger-1 space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-main pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
            Validation Verdict
          </p>
          <h2 id="verdict-panel-heading" className="text-2xl font-bold text-text-main">
            {report.verdict.label}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-text-secondary">
            {report.overview.summary}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
          <Info className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          AI guidance, not verified fact
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {highlightCards.map((card) => (
          <div key={card.title} className="rounded-xl border border-border-main bg-bg-secondary/60 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">{card.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-text-main">{card.text}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-text-main">Readiness Checks</h3>
          <p className="text-xs text-text-secondary">
            Scale: <strong className="text-danger-text">1 blocked or oversized</strong> ·{" "}
            <strong className="text-warning-text">2 workable with fixes</strong> ·{" "}
            <strong className="text-accent-primary">3 ready</strong>
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {report.readiness_checks.map((check) => (
            <div
              key={check.name}
              className="rounded-xl border border-border-main bg-bg-secondary/50 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-primary/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-text-main">
                  {CHECK_TITLES[check.name]}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    levelStyle(check.level)
                  )}
                >
                  {check.level === 3 ? (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  ) : check.level === 2 ? (
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  )}
                  Level {check.level} · {check.label}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "h-1.5 rounded-full",
                      step <= check.level ? levelBarColor(check.level) : "bg-border-main"
                    )}
                  />
                ))}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-text-secondary">{check.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
