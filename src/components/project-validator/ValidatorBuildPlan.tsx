"use client";

import type { ValidatorBuildPhase } from "@/lib/project-validator/types";
import { useInViewOnce } from "./useInViewOnce";

export function ValidatorBuildPlan({ phases }: { phases: ValidatorBuildPhase[] }) {
  const { ref, isVisible } = useInViewOnce<HTMLElement>(0.15);
  const maxDay = Math.max(14, ...phases.map((p) => p.end_day));

  return (
    <section
      id="sec-build-plan"
      ref={ref}
      data-visible={isVisible}
      aria-labelledby="build-plan-heading"
      className="hp-section-reveal space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="build-plan-heading" className="text-base font-bold text-text-main">
          2-Week Build Plan
        </h3>
        <span className="text-xs text-text-muted">Day 1 – Day {maxDay}</span>
      </div>

      <ul className="space-y-3">
        {phases.map((item, idx) => {
          const leftPct = Math.max(0, ((item.start_day - 1) / maxDay) * 100);
          const widthPct = Math.max(8, ((item.end_day - item.start_day + 1) / maxDay) * 100);
          return (
            <li key={`${item.phase}-${idx}`} className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-text-main">{item.phase}</span>
                <span className="shrink-0 text-text-muted">
                  Day {item.start_day}
                  {item.end_day > item.start_day ? `–${item.end_day}` : ""}
                </span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-bg-secondary">
                {isVisible && (
                  <div
                    className="hp-bar-grow absolute top-0 bottom-0 rounded-full bg-accent-primary"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                      animationDelay: `${idx * 140}ms`,
                    }}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
