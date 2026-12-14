"use client";

import * as React from "react";
import { Check, Wrench } from "lucide-react";
import { extractChecklistItems } from "@/lib/project-validator/mappers";
import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";

interface ValidatorFixChecklistProps {
  report: ProjectValidationReport;
  resolvedFixes: string[];
  isHighlighted?: boolean;
  onToggleFix: (fixText: string) => void;
  onApplySingleFix: (fixText: string) => void;
}

export function ValidatorFixChecklist({
  report,
  resolvedFixes,
  isHighlighted = false,
  onToggleFix,
  onApplySingleFix,
}: ValidatorFixChecklistProps) {
  const items = React.useMemo(() => extractChecklistItems(report), [report]);

  const resolvedSet = new Set(resolvedFixes);
  const openCount = items.filter((item) => !resolvedSet.has(item)).length;
  const badgeText = openCount === 0 ? "All fixed" : `${openCount} open`;

  return (
    <section
      id="fix-checklist"
      aria-labelledby="fix-checklist-heading"
      className={cn(
        "space-y-4 rounded-2xl border border-warning-border bg-bg-card p-6 shadow-[var(--shadow-card)] transition-shadow duration-150",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id="fix-checklist-heading" className="text-base font-bold text-text-main">
            Fix these before the blueprint
          </h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            Tick an item or press Apply to idea to update your draft and unlock Revalidate.
          </p>
        </div>

        <span
          key={badgeText}
          className={cn(
            "hp-fade-up inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
            openCount === 0
              ? "border-accent-primary/40 bg-accent-soft text-accent-primary"
              : "border-warning-border bg-warning-bg text-warning-text"
          )}
        >
          {openCount === 0 && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          {badgeText}
        </span>
      </div>

      <ul className="space-y-2.5">
        {items.map((item, idx) => {
          const id = `fix-check-${idx}`;
          const isDone = resolvedSet.has(item);
          return (
            <li
              key={item}
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-border-main bg-bg-secondary/60 p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xs sm:flex-row sm:items-center"
            >
              <label
                htmlFor={id}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-3 text-xs leading-relaxed text-text-main"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={isDone}
                  onChange={() => onToggleFix(item)}
                  className="h-4 w-4 shrink-0 accent-[var(--primary)]"
                />
                <span className={cn("transition-all duration-200", isDone && "line-through text-text-muted")}>
                  {item}
                </span>
              </label>

              <button
                type="button"
                disabled={isDone}
                onClick={() => onApplySingleFix(item)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-main bg-bg-card px-3.5 text-xs font-semibold text-text-main transition-all duration-150 hover:border-accent-primary/50 hover:text-accent-primary active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:opacity-50"
              >
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                {isDone ? "Applied" : "Apply to idea"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
