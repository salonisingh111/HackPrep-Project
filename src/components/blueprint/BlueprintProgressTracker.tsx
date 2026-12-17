"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type BlueprintStageKey = "import" | "context" | "generate" | "review" | "handoff";

const STAGES: readonly { key: BlueprintStageKey; label: string; stepNum: number }[] = [
  { key: "import", label: "Import", stepNum: 1 },
  { key: "context", label: "Context", stepNum: 2 },
  { key: "generate", label: "Generate", stepNum: 3 },
  { key: "review", label: "Review", stepNum: 4 },
  { key: "handoff", label: "Approve and hand off", stepNum: 5 },
];

export function BlueprintProgressTracker({ activeStage }: { activeStage: BlueprintStageKey }) {
  const activeIdx = STAGES.findIndex((s) => s.key === activeStage);

  return (
    <nav aria-label="Blueprint workflow progress" className="hp-report-enter overflow-x-auto pb-1">
      <ol className="flex min-w-max items-center gap-2 sm:gap-3">
        {STAGES.map((stage, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <li key={stage.key} className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors duration-150",
                  isDone && "border-accent-primary bg-accent-primary text-accent-primary-fg",
                  isCurrent && "border-accent-primary bg-accent-soft text-accent-primary ring-2 ring-accent-primary/25",
                  !isDone && !isCurrent && "border-border-main bg-bg-secondary text-text-muted"
                )}
              >
                {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : stage.stepNum}
              </span>
              <span
                className={cn(
                  "text-xs font-medium whitespace-nowrap",
                  isCurrent ? "font-semibold text-text-main" : isDone ? "text-text-secondary" : "text-text-muted"
                )}
              >
                {stage.label}
              </span>
              {idx < STAGES.length - 1 && (
                <span aria-hidden="true" className="mx-1 hidden h-px w-6 bg-border-main sm:inline-block" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
