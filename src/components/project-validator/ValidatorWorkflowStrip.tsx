"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Idea" },
  { id: 2, label: "Constraints" },
  { id: 3, label: "AI validation" },
  { id: 4, label: "Report" },
  { id: 5, label: "Improve" },
  { id: 6, label: "Blueprint" },
] as const;

export function ValidatorWorkflowStrip({
  hasFixesDone = false,
}: {
  hasFixesDone?: boolean;
}) {
  return (
    <nav
      aria-label="Validation workflow steps"
      className="hp-report-enter flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card px-4 py-3 shadow-[var(--shadow-card)]"
      style={{ animationDelay: "80ms" }}
    >
      <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
        {STEPS.map((step) => {
          const isCompleted = step.id <= 3 || (step.id === 5 && hasFixesDone);
          const isActive = step.id === 4;
          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-2 rounded-xl border px-3 py-1.5",
                isActive
                  ? "border-accent-primary bg-accent-soft font-semibold text-accent-primary"
                  : isCompleted
                    ? "border-border-main bg-bg-secondary text-text-main"
                    : "border-border-main bg-bg-card text-text-muted"
              )}
            >
              <span
                className={cn(
                  "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  isCompleted || isActive
                    ? "bg-accent-primary text-accent-primary-fg"
                    : "border border-border-main bg-bg-secondary text-text-muted"
                )}
              >
                {isCompleted ? <Check className="h-3 w-3" aria-hidden="true" /> : step.id}
              </span>
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
