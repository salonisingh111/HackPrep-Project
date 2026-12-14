"use client";

import { History, Pencil } from "lucide-react";
import type {
  ProjectValidatorInput,
  ValidationRevisionEntry,
  ValidationStatus,
} from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";

interface ValidatorBriefStripProps {
  input: ProjectValidatorInput;
  revision: number;
  status: ValidationStatus;
  revisions: ValidationRevisionEntry[];
  onEditDetails: () => void;
}

export function ValidatorBriefStrip({
  input,
  revision,
  status,
  revisions,
  onEditDetails,
}: ValidatorBriefStripProps) {
  const latestChanges = revisions[0]?.changesSummary ?? [];

  return (
    <section
      aria-label="Project brief summary"
      className="hp-fade-up space-y-3 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-text-main">{input.projectName}</h2>
            <span className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-text-secondary">
              Revision {revision}
            </span>
            <span className="rounded-full border border-accent-primary/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-accent-primary">
              {status}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
            <span>Domain: {input.domain}</span>
            <span>Team: {input.teamSize}</span>
            <span>Time: {input.developmentTime}</span>
            {input.techStack.length > 0 && <span>Stack: {input.techStack.join(", ")}</span>}
          </div>
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={onEditDetails}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit details
        </Button>
      </div>

      {revision > 1 && latestChanges.length > 0 && (
        <div className="rounded-xl border border-border-main bg-bg-secondary/60 px-4 py-3 text-xs">
          <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
            <History className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
            What changed in Revision {revision}
          </p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-text-secondary">
            {latestChanges.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
