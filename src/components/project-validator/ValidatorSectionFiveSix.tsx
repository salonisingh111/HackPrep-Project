"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { STATUS_VISUAL_MAP, toneFromRiskSeverity } from "./status-styles";
import { useInViewOnce } from "./useInViewOnce";

export function ValidatorSectionFiveSix({
  report,
  isRisksHighlighted = false,
}: {
  report: ProjectValidationReport;
  isRisksHighlighted?: boolean;
}) {
  const [openIndices, setOpenIndices] = React.useState<number[]>([0]);
  const sec5 = useInViewOnce<HTMLElement>(0.15);
  const sec6 = useInViewOnce<HTMLElement>(0.15);

  const toggleRisk = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <>
      <section
        id="sec-risks"
        ref={sec5.ref}
        data-visible={sec5.isVisible}
        aria-labelledby="sec-5-heading"
        className={cn(
          "hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
          isRisksHighlighted && "hp-changed-flash"
        )}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">5</span>
          <h3 id="sec-5-heading" className="text-base font-bold text-text-main">Risk Analysis</h3>
        </div>

        <ul className="space-y-2.5">
          {report.risks.map((risk, idx) => {
            const isExpanded = openIndices.includes(idx);
            const likeVisual = STATUS_VISUAL_MAP[toneFromRiskSeverity(risk.likelihood)];
            const impactVisual = STATUS_VISUAL_MAP[toneFromRiskSeverity(risk.impact)];
            const LikeIcon = likeVisual.icon;
            const ImpactIcon = impactVisual.icon;

            return (
              <li key={`${risk.title}-${idx}`} className="overflow-hidden rounded-xl border border-border-main bg-bg-secondary/60">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleRisk(idx)}
                  className="flex min-h-[44px] w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text-main">{risk.title}</p>
                    <p className="text-[11px] text-text-muted">{risk.category}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", likeVisual.badgeClass)}>
                      <LikeIcon className="h-3 w-3" aria-hidden="true" />
                      Likelihood: {risk.likelihood}
                    </span>
                    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", impactVisual.badgeClass)}>
                      <ImpactIcon className="h-3 w-3" aria-hidden="true" />
                      Impact: {risk.impact}
                    </span>
                    <ChevronDown className={cn("h-4 w-4 text-text-secondary transition-transform duration-200", isExpanded && "rotate-180")} aria-hidden="true" />
                  </div>
                </button>

                <div className="hp-accordion-grid" data-open={isExpanded}>
                  <div className="overflow-hidden">
                    <div className="border-t border-border-main bg-bg-card px-4 py-3 text-xs">
                      <p className="leading-relaxed text-text-secondary">
                        <strong className="text-text-main">Mitigation:</strong> {risk.mitigation}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        id="sec-recommendations"
        ref={sec6.ref}
        data-visible={sec6.isVisible}
        aria-labelledby="sec-6-heading"
        className="hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary text-xs font-bold text-accent-primary-fg">6</span>
          <h3 id="sec-6-heading" className="text-base font-bold text-text-main">Recommendations and Next Steps</h3>
        </div>

        <div className="grid gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-text-main">Improvements</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {report.recommendations.improvements.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-accent-primary">Next steps</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-text-main">
              {report.recommendations.next_steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </div>
          <div className="rounded-xl border border-border-main bg-bg-secondary/40 p-4">
            <p className="font-semibold text-warning-text">Assumptions to verify</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
              {report.recommendations.assumptions_to_verify.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
