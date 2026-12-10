"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Domain & problem" },
  { id: 2, label: "Team & stack" },
  { id: 3, label: "Rules & generate" },
] as const;

interface DiscoveryStepperProps {
  currentStep: 1 | 2 | 3;
  onStepSelect?: (step: 1 | 2 | 3) => void;
}

export function DiscoveryStepper({ currentStep, onStepSelect }: DiscoveryStepperProps) {
  return (
    <nav aria-label="Discovery progress" className="mx-auto w-full max-w-[700px]">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const canJump = isCompleted && Boolean(onStepSelect);

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onStepSelect?.(step.id)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                  isCurrent
                    ? "border-accent-primary bg-bg-card text-text-main shadow-[var(--shadow-card)]"
                    : isCompleted
                      ? "border-accent-primary/40 bg-accent-soft text-accent-primary hover:border-accent-primary"
                      : "border-border-main bg-bg-secondary text-text-secondary"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    isCompleted
                      ? "bg-accent-primary text-accent-primary-fg"
                      : isCurrent
                        ? "bg-accent-primary text-accent-primary-fg"
                        : "border border-border-main bg-bg-card text-text-secondary"
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.id}
                </span>
                <span className="truncate">{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
