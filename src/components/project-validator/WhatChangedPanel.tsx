"use client";

import { History, X } from "lucide-react";
import type { StructuredRevisionDiff } from "@/lib/project-validator/diff";
import { cn } from "@/lib/utils";

interface WhatChangedPanelProps {
  revision: number;
  diff: StructuredRevisionDiff;
  isHighlighted: boolean;
  onDismiss: () => void;
}

export function WhatChangedPanel({
  revision,
  diff,
  isHighlighted,
  onDismiss,
}: WhatChangedPanelProps) {
  const bullets = [
    ...diff.readinessMoved,
    ...diff.resolvedFixes.map((f) => `Resolved fix: ${f}`),
    ...diff.featuresChanged,
    ...diff.risksChanged,
  ];

  return (
    <div
      className={cn(
        "rounded-xl border border-accent-primary/35 bg-accent-soft/50 px-4 py-3 text-xs",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
          <History className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          What changed in Revision {revision}
        </p>
        <button
          type="button"
          aria-label="Dismiss what changed panel"
          onClick={onDismiss}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-bg-card hover:text-text-main"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {bullets.length > 0 ? (
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
          {bullets.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-1.5 text-text-secondary">
          Report revalidated against your updated inputs with unchanged readiness levels.
        </p>
      )}
    </div>
  );
}
