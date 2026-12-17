"use client";

import * as React from "react";
import { ChevronRight, FileText, Plus } from "lucide-react";
import type { ProjectValidatorInput } from "@/lib/project-validator/types";
import { cn } from "@/lib/utils";

interface ValidationBasisPanelProps {
  input: ProjectValidatorInput;
  isReadOnly?: boolean;
  onAddMissingField: (field: keyof ProjectValidatorInput) => void;
}

export function ValidationBasisPanel({
  input,
  isReadOnly = false,
  onAddMissingField,
}: ValidationBasisPanelProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const rows: {
    key: keyof ProjectValidatorInput;
    label: string;
    value: string;
  }[] = [
    { key: "projectName", label: "Project name", value: input.projectName.trim() },
    { key: "domain", label: "Domain", value: input.domain.trim() },
    { key: "problemStatement", label: "Problem statement", value: input.problemStatement.trim() },
    { key: "proposedSolution", label: "Proposed solution", value: input.proposedSolution.trim() },
    { key: "teamSize", label: "Team size", value: input.teamSize.trim() },
    { key: "developmentTime", label: "Development time", value: input.developmentTime.trim() },
    { key: "targetUsers", label: "Target users", value: input.targetUsers.trim() },
    { key: "techStack", label: "Preferred stack", value: input.techStack.join(", ") },
    { key: "teamSkills", label: "Team skills", value: input.teamSkills.join(", ") },
  ];

  return (
    <div className="rounded-xl border border-border-main bg-bg-secondary/50 px-4 py-2">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-[40px] w-full items-center justify-between gap-2 text-left text-xs font-semibold text-text-main hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <span className="inline-flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          What the AI used
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-normal text-text-muted">
          Results depend on these inputs.
          <ChevronRight
            className={cn("h-3.5 w-3.5 transition-transform duration-150", isOpen && "rotate-90")}
            aria-hidden="true"
          />
        </span>
      </button>

      {isOpen && (
        <dl className="mt-2 grid gap-2 border-t border-border-main pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <div key={row.key} className="rounded-lg border border-border-main bg-bg-card p-2.5">
              <dt className="text-[11px] font-semibold text-text-muted">{row.label}</dt>
              <dd className="mt-1 flex items-center justify-between gap-2 text-text-main">
                {row.value ? (
                  <span className="line-clamp-2">{row.value}</span>
                ) : (
                  <>
                    <span className="italic text-text-muted">Not provided</span>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => onAddMissingField(row.key)}
                        className="inline-flex min-h-[28px] items-center gap-0.5 rounded-md border border-accent-primary/35 bg-accent-soft px-2 text-[11px] font-semibold text-accent-primary hover:opacity-90"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        Add
                      </button>
                    )}
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
