"use client";

import { Eye, Pencil } from "lucide-react";
import type { StructuredRevisionDiff } from "@/lib/project-validator/diff";
import type {
  ProjectValidatorInput,
  ValidationRevisionEntry,
  ValidationStatus,
} from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { ValidationBasisPanel } from "./ValidationBasisPanel";
import { WhatChangedPanel } from "./WhatChangedPanel";

interface ValidatorBriefStripProps {
  input: ProjectValidatorInput;
  latestRevision: number;
  viewedRevision: number;
  revisions: ValidationRevisionEntry[];
  status: ValidationStatus;
  updatedAt: string;
  diff: StructuredRevisionDiff | null;
  showWhatChanged: boolean;
  isHighlighted?: boolean;
  onSelectRevision: (rev: number) => void;
  onDismissWhatChanged: () => void;
  onEditDetails: (focusField?: keyof ProjectValidatorInput) => void;
}

export function ValidatorBriefStrip({
  input,
  latestRevision,
  viewedRevision,
  revisions,
  status,
  updatedAt,
  diff,
  showWhatChanged,
  isHighlighted = false,
  onSelectRevision,
  onDismissWhatChanged,
  onEditDetails,
}: ValidatorBriefStripProps) {
  const isReadOnly = viewedRevision !== latestRevision;
  const formattedDate = new Date(updatedAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section
      aria-label="Project brief summary"
      className="hp-report-enter space-y-3 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)]"
      style={{ animationDelay: "160ms" }}
    >
      {isReadOnly && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2 text-xs text-warning-text">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            You are viewing Revision {viewedRevision} (read-only snapshot).
          </span>
          <button
            type="button"
            onClick={() => onSelectRevision(latestRevision)}
            className="font-semibold underline hover:opacity-85"
          >
            Back to Revision {latestRevision}
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-text-main">{input.projectName}</h2>

            {revisions.length > 1 ? (
              <select
                aria-label="Select revision history"
                value={viewedRevision}
                onChange={(e) => onSelectRevision(Number(e.target.value))}
                className="min-h-[30px] rounded-full border border-border-main bg-bg-secondary px-2.5 text-[11px] font-semibold text-text-main focus:border-accent-primary focus:outline-none"
              >
                {revisions.map((r) => (
                  <option key={r.id} value={r.revision}>
                    Revision {r.revision}{r.revision === latestRevision ? " (Latest)" : ""}
                  </option>
                ))}
              </select>
            ) : (
              <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
                Revision {viewedRevision}
              </span>
            )}

            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
              {status === "saved" ? `Saved report · ${formattedDate}` : `Validated · ${formattedDate}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5">{input.domain}</span>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5">{input.teamSize}</span>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5">{input.developmentTime}</span>
            {input.techStack.map((tech) => (
              <span key={tech} className="rounded-full border border-accent-primary/25 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-primary">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={() => onEditDetails()}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit details
        </Button>
      </div>

      <ValidationBasisPanel
        input={input}
        isReadOnly={isReadOnly}
        onAddMissingField={(field) => onEditDetails(field)}
      />

      {!isReadOnly && viewedRevision > 1 && diff && showWhatChanged && (
        <WhatChangedPanel
          revision={viewedRevision}
          diff={diff}
          isHighlighted={isHighlighted}
          onDismiss={onDismissWhatChanged}
        />
      )}
    </section>
  );
}
