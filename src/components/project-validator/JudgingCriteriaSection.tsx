"use client";

import type { JudgingCriterionCheck } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";
import { STATUS_VISUAL_MAP, toneFromJudgingStatus } from "./status-styles";
import { useInViewOnce } from "./useInViewOnce";

const STATUS_LABEL: Record<JudgingCriterionCheck["status"], string> = {
  covered: "Covered",
  partly: "Partly",
  not_covered: "Not covered",
};

export function JudgingCriteriaSection({ items }: { items: JudgingCriterionCheck[] }) {
  const { ref, isVisible } = useInViewOnce<HTMLElement>(0.15);
  if (items.length === 0) return null;

  return (
    <section
      id="sec-judging"
      ref={ref}
      data-visible={isVisible}
      aria-labelledby="sec-judging-heading"
      className="hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-xs font-bold text-accent-primary">
          7
        </span>
        <h3 id="sec-judging-heading" className="text-base font-bold text-text-main">
          Judging Criteria Check
        </h3>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((item, idx) => {
          const visual = STATUS_VISUAL_MAP[toneFromJudgingStatus(item.status)];
          const Icon = visual.icon;
          return (
            <li
              key={`${item.criterion}-${idx}`}
              className="rounded-xl border border-border-main bg-bg-secondary/60 p-4 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-text-main">{item.criterion}</span>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                    visual.badgeClass
                  )}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  {STATUS_LABEL[item.status]}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-text-secondary">{item.reason}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
