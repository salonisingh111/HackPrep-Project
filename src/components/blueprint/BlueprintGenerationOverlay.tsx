"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  "Reading your project",
  "Choosing a stack",
  "Designing architecture",
  "Planning the database",
  "Building the roadmap",
] as const;

export function BlueprintGenerationOverlay() {
  const [activeIdx, setActiveIdx] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-[780px] space-y-5 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Loader2 className="h-5 w-5 animate-spin text-accent-primary" aria-hidden="true" />
          <h2 className="text-lg font-bold text-text-main">Generating Technical Blueprint</h2>
        </div>
        <span className="rounded-full border border-warning-border bg-warning-bg px-2.5 py-0.5 text-[11px] font-semibold text-warning-text">
          Working
        </span>
      </div>

      <p className="text-xs text-text-secondary">{STAGES[activeIdx]}...</p>

      <div className="flex flex-wrap gap-2">
        {STAGES.map((label, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <span
              key={label}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200",
                isDone && "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
                isCurrent && "border-accent-primary bg-accent-soft text-accent-primary",
                !isDone && !isCurrent && "border-border-main bg-bg-secondary text-text-muted"
              )}
            >
              {isDone && <Check className="h-3 w-3" aria-hidden="true" />}
              {label}
            </span>
          );
        })}
      </div>

      <div className="space-y-3 pt-2">
        <div className="h-10 w-full animate-pulse rounded-xl bg-bg-secondary" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-bg-secondary" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-bg-secondary" />
      </div>
    </section>
  );
}
