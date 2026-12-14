"use client";

import * as React from "react";
import { Check, Loader2, RefreshCw, Wrench } from "lucide-react";
import type { ProjectValidationReport } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";

interface ValidatorFixChecklistProps {
  report: ProjectValidationReport;
  isRevalidating: boolean;
  onApplyToIdea: (selectedFixes: string[]) => void;
  onRevalidateWithChanges: () => void;
}

export function ValidatorFixChecklist({
  report,
  isRevalidating,
  onApplyToIdea,
  onRevalidateWithChanges,
}: ValidatorFixChecklistProps) {
  const items = React.useMemo(() => {
    const raw = [
      report.verdict.fix_first,
      ...report.idea_analysis.improvements,
      ...report.idea_analysis.missing_information,
      ...report.recommendations.improvements,
    ]
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set(raw)).slice(0, 6);
  }, [report]);

  const [selected, setSelected] = React.useState<string[]>(items.slice(0, 2));
  const [appliedNote, setAppliedNote] = React.useState<string | null>(null);

  React.useEffect(() => {
    setSelected(items.slice(0, 2));
    setAppliedNote(null);
  }, [items]);

  const toggleItem = (text: string) => {
    setSelected((prev) =>
      prev.includes(text) ? prev.filter((item) => item !== text) : [...prev, text]
    );
  };

  const handleApply = () => {
    if (selected.length === 0) return;
    onApplyToIdea(selected);
    setAppliedNote(
      `Applied ${selected.length} ${selected.length === 1 ? "fix" : "fixes"} to your project description. Run Revalidate with changes to update the report.`
    );
  };

  return (
    <section
      aria-labelledby="fix-checklist-heading"
      className="hp-fade-up hp-stagger-2 space-y-4 rounded-2xl border border-warning-border bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="fix-checklist-heading" className="text-base font-bold text-text-main">
            Fix these before the blueprint
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Select fixes to apply directly to your project idea, then revalidate to verify readiness.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={selected.length === 0 || isRevalidating}
            onClick={handleApply}
          >
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            Apply to idea
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isRevalidating}
            onClick={onRevalidateWithChanges}
          >
            {isRevalidating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Revalidating...
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Revalidate with changes
              </>
            )}
          </Button>
        </div>
      </div>

      {appliedNote && (
        <p className="inline-flex w-full items-center gap-2 rounded-xl border border-accent-primary/40 bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent-primary">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          {appliedNote}
        </p>
      )}

      <ul className="grid gap-2.5 md:grid-cols-2">
        {items.map((item, idx) => {
          const id = `fix-item-${idx}`;
          const isChecked = selected.includes(item);
          return (
            <li key={item}>
              <label
                htmlFor={id}
                className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-border-main bg-bg-secondary/60 p-3 text-xs leading-relaxed text-text-main transition-colors duration-150 hover:border-accent-primary/45"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleItem(item)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--primary)]"
                />
                <span>{item}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
