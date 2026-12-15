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
  canReachStep2: boolean;
  canReachStep3: boolean;
  onStepSelect: (step: 1 | 2 | 3) => void;
}

export function DiscoveryStepper({
  currentStep,
  canReachStep2,
  canReachStep3,
  onStepSelect,
}: DiscoveryStepperProps) {
  return (
    <nav aria-label="Discovery progress" className="mx-auto w-full max-w-[720px]">
      <ol className="grid grid-cols-3 gap-2 sm:gap-3">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isReachable =
            step.id === 1 || (step.id === 2 && canReachStep2) || (step.id === 3 && canReachStep3);

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!isReachable || isCurrent}
                onClick={() => isReachable && onStepSelect(step.id)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Step ${step.id}: ${step.label}`}
                className={cn(
                  "flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:justify-start sm:px-3.5",
                  isCurrent
                    ? "border-accent-primary bg-bg-card text-text-main shadow-[var(--shadow-card)]"
                    : isCompleted || isReachable
                      ? "border-accent-primary/40 bg-accent-soft text-accent-primary hover:border-accent-primary"
                      : "cursor-not-allowed border-border-main bg-bg-secondary text-text-muted opacity-80"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    isCompleted || isCurrent
                      ? "bg-accent-primary text-accent-primary-fg"
                      : "border border-border-main bg-bg-card text-text-secondary"
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.id}
                </span>
                <span className="hidden truncate sm:inline">{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
