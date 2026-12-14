"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

const STAGES = [
  "Reading your idea",
  "Checking constraints",
  "Building your report",
] as const;

export function ValidationLoadingPanel() {
  const [stageIdx, setStageIdx] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-[1040px] space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-4">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-accent-primary" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-text-main">{STAGES[stageIdx]}...</p>
            <p className="text-xs text-text-secondary">
              Evaluating problem clarity, scope feasibility, team skills, and build risks.
            </p>
          </div>
        </div>

        <ol className="flex flex-wrap items-center gap-2 text-xs">
          {STAGES.map((label, idx) => (
            <li
              key={label}
              className={
                idx <= stageIdx
                  ? "rounded-full border border-accent-primary/40 bg-accent-soft px-3 py-1 font-semibold text-accent-primary"
                  : "rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-text-muted"
              }
            >
              {idx + 1}. {label}
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-xl border border-border-main bg-bg-secondary/70"
          />
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-44 animate-pulse rounded-xl border border-border-main bg-bg-secondary/70" />
        <div className="h-44 animate-pulse rounded-xl border border-border-main bg-bg-secondary/70" />
      </div>
    </section>
  );
}
