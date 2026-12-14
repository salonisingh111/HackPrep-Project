"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { ProjectValidationReport, RiskScale } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";

function scaleBadge(level: RiskScale): string {
  if (level === "high") return "border-danger-border bg-danger-bg text-danger-text";
  if (level === "medium") return "border-warning-border bg-warning-bg text-warning-text";
  return "border-border-main bg-bg-card text-accent-primary";
}

export function ValidatorRisksBuildPlan({ report }: { report: ProjectValidationReport }) {
  const [expandedIdx, setExpandedIdx] = React.useState<number | null>(0);
  const maxDay = Math.max(14, ...report.build_plan.map((p) => p.end_day));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="risks-heading"
          className="hp-fade-up hp-stagger-5 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
        >
          <h3 id="risks-heading" className="text-base font-bold text-text-main">
            5. Risks &amp; Mitigations
          </h3>

          <ul className="space-y-2.5">
            {report.risks.map((risk, idx) => {
              const isExpanded = expandedIdx === idx;
              return (
                <li key={`${risk.title}-${idx}`} className="overflow-hidden rounded-xl border border-border-main bg-bg-secondary/60">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-main">{risk.title}</p>
                      <p className="text-[11px] text-text-muted">{risk.category}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", scaleBadge(risk.impact))}>
                        Impact: {risk.impact}
                      </span>
                      <ChevronDown className={cn("h-4 w-4 text-text-secondary transition-transform duration-150", isExpanded && "rotate-180")} aria-hidden="true" />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="space-y-1.5 border-t border-border-main bg-bg-card px-4 py-3 text-xs">
                      <p className="text-text-muted">Likelihood: <span className="capitalize font-medium text-text-main">{risk.likelihood}</span></p>
                      <p className="leading-relaxed text-text-secondary"><strong className="text-text-main">Mitigation:</strong> {risk.mitigation}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="recommendations-heading"
          className="hp-fade-up hp-stagger-5 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
        >
          <h3 id="recommendations-heading" className="text-base font-bold text-text-main">
            6. Recommendations &amp; Next Steps
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <p className="font-semibold text-text-main">Concrete improvements</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-text-secondary">
                {report.recommendations.improvements.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-accent-primary">Next steps</p>
              <ol className="mt-1 list-decimal space-y-1 pl-4 text-text-main">
                {report.recommendations.next_steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </div>
            <div>
              <p className="font-semibold text-warning-text">Assumptions to verify</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-text-secondary">
                {report.recommendations.assumptions_to_verify.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="build-plan-heading"
        className="hp-fade-up hp-stagger-5 space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="build-plan-heading" className="text-base font-bold text-text-main">
            2-Week Build Plan
          </h3>
          <span className="text-xs text-text-muted">Day 1 – Day {maxDay}</span>
        </div>

        <ul className="space-y-3">
          {report.build_plan.map((item, idx) => {
            const leftPct = Math.max(0, ((item.start_day - 1) / maxDay) * 100);
            const widthPct = Math.max(8, ((item.end_day - item.start_day + 1) / maxDay) * 100);
            return (
              <li key={`${item.phase}-${idx}`} className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-text-main">{item.phase}</span>
                  <span className="shrink-0 text-text-muted">
                    Day {item.start_day}{item.end_day > item.start_day ? `–${item.end_day}` : ""}
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-bg-secondary">
                  <div
                    className="hp-bar-grow absolute top-0 bottom-0 rounded-full bg-accent-primary"
                    style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
