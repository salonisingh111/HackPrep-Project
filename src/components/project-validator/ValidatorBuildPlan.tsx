"use client";

import { parseDevelopmentTime } from "@/lib/project-validator/time-scale";
import type { ValidatorBuildPhase } from "@/lib/project-validator/types";
import { useInViewOnce } from "./useInViewOnce";

interface ValidatorBuildPlanProps {
  developmentTime: string;
  phases: ValidatorBuildPhase[];
}

export function ValidatorBuildPlan({ developmentTime, phases }: ValidatorBuildPlanProps) {
  const { ref, isVisible } = useInViewOnce<HTMLElement>(0.15);
  const scale = parseDevelopmentTime(developmentTime);
  const unit = phases[0]?.unit ?? scale.unit;
  const totalSpan = Math.max(scale.total, ...phases.map((p) => p.end), 1);

  const axisPrefix = unit === "hours" ? "Hour" : "Day";
  const midTick = Math.round(totalSpan / 2);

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
          Build plan ({scale.label})
        </h3>
        <span className="text-xs text-text-muted">
          {axisPrefix} 0 – {axisPrefix} {totalSpan}
        </span>
      </div>

      <div className="flex justify-between text-[11px] font-medium text-text-muted">
        <span>{axisPrefix} 0</span>
        <span>{axisPrefix} {midTick}</span>
        <span>{axisPrefix} {totalSpan}</span>
      </div>

      <ul className="space-y-3">
        {phases.map((item, idx) => {
          const leftPct = Math.max(0, Math.min(92, (item.start / totalSpan) * 100));
          const rawWidthPct = ((item.end - item.start) / totalSpan) * 100;
          const widthPct = Math.max(6, Math.min(100 - leftPct, rawWidthPct));

          return (
            <li key={`${item.phase}-${idx}`} className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-text-main">{item.phase}</span>
                <span className="shrink-0 text-text-muted">
                  {axisPrefix} {item.start}–{item.end}
                </span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-bg-secondary">
                {isVisible && (
                  <div
                    className="hp-bar-grow absolute top-0 bottom-0 rounded-full bg-accent-primary"
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      animationDelay: `${idx * 120}ms`,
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
