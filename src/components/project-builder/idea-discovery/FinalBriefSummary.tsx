"use client";

import { Pencil } from "lucide-react";
import {
  resolveEffectiveDomain,
  resolveEffectiveTime,
  type IdeaDiscoveryBrief,
} from "@/lib/idea-discovery/types";

interface FinalBriefSummaryProps {
  brief: IdeaDiscoveryBrief;
  onJumpToStep: (step: 1 | 2) => void;
}

export function FinalBriefSummary({ brief, onJumpToStep }: FinalBriefSummaryProps) {
  const rows: { label: string; value: string; editStep?: 1 | 2 }[] = [
    { label: "Domain", value: resolveEffectiveDomain(brief) || "Not selected", editStep: 1 },
    { label: "Problem statement", value: brief.problemStatement.trim() || "Open within domain", editStep: 1 },
    { label: "Project purpose", value: brief.projectPurpose, editStep: 1 },
    { label: "Difficulty", value: brief.difficulty, editStep: 2 },
    { label: "Development time", value: resolveEffectiveTime(brief) || "Not specified", editStep: 2 },
    { label: "Team size", value: brief.teamSize, editStep: 2 },
    {
      label: "Team skills",
      value: brief.teamSkills.length > 0 ? brief.teamSkills.join(", ") : "None specified",
      editStep: 2,
    },
    { label: "Preferred stack", value: brief.preferredTechnologies.join(", "), editStep: 2 },
    { label: "Constraints", value: brief.additionalRequirements.trim() || "None" },
    { label: "Number of ideas", value: `${brief.ideaCount} Ideas` },
  ];

  return (
    <div className="space-y-2 rounded-xl border border-border-main bg-bg-secondary p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-text-main">Final Brief Summary</p>
      <dl className="divide-y divide-border-main/70 text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-3 py-2">
            <div className="min-w-0 flex-1">
              <dt className="font-medium text-text-muted">{row.label}</dt>
              <dd className="mt-0.5 break-words text-text-main">{row.value}</dd>
            </div>
            {row.editStep && (
              <button
                type="button"
                onClick={() => onJumpToStep(row.editStep!)}
                aria-label={`Edit ${row.label}`}
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-accent-primary hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
                Edit
              </button>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
