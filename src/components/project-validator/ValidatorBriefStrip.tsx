"use client";

import { History, Pencil } from "lucide-react";
import type { StructuredRevisionDiff } from "@/lib/project-validator/diff";
import type {
  ProjectValidatorInput,
  ValidationStatus,
} from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ValidatorBriefStripProps {
  input: ProjectValidatorInput;
  revision: number;
  status: ValidationStatus;
  updatedAt: string;
  diff: StructuredRevisionDiff | null;
  isHighlighted?: boolean;
  onEditDetails: () => void;
}

export function ValidatorBriefStrip({
  input,
  revision,
  status,
  updatedAt,
  diff,
  isHighlighted = false,
  onEditDetails,
}: ValidatorBriefStripProps) {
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-text-main">{input.projectName}</h2>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
              Revision {revision}
            </span>
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
              {status === "saved" ? `Saved report · ${formattedDate}` : `Validated · ${formattedDate}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5">{input.domain}</span>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5">{input.teamSize}</span>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5">{input.developmentTime}</span>
            {input.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-accent-primary/25 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-primary"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={onEditDetails}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit details
        </Button>
      </div>

      {revision > 1 && diff && (
        <div
          className={cn(
            "rounded-xl border border-border-main bg-bg-secondary/70 px-4 py-3 text-xs",
            isHighlighted && "hp-changed-flash"
          )}
        >
          <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
            <History className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            What changed in Revision {revision}
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-text-secondary">
            {diff.summary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
