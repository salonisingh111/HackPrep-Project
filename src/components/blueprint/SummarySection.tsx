"use client";

import { Lock } from "lucide-react";
import type { BlueprintSectionStatus, BlueprintSections } from "@/lib/blueprint/types";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface SummarySectionProps {
  summary: BlueprintSections["summary"];
  status: BlueprintSectionStatus;
  isUnlocked: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
}

export function SummarySection({
  summary,
  status,
  isUnlocked,
  isReadOnly,
  onMarkReviewed,
}: SummarySectionProps) {
  const tiles = [
    { label: "Stack", value: summary.stack_line },
    { label: "Architecture", value: summary.architecture_line },
    { label: "Database", value: summary.database_line },
    { label: "APIs", value: summary.apis_line },
    { label: "Phases", value: summary.phases_line },
    { label: "Team", value: summary.team_line },
    { label: "Technical risks", value: summary.technical_risks.join(" · ") },
    { label: "MVP scope", value: summary.mvp_scope },
  ];

  return (
    <section
      id="bp-summary"
      aria-labelledby="bp-sum-h"
      className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <SectionHeaderBar
        num={8}
        title="Final summary"
        headingId="bp-sum-h"
        tagText="Server-derived"
        status={status}
        isLocked={!isUnlocked}
        isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed}
      />

      {!isUnlocked && (
        <div className="flex items-center gap-2 rounded-xl border border-border-main bg-bg-secondary/60 px-3.5 py-2.5 text-xs text-text-secondary">
          <Lock className="h-4 w-4 text-text-muted" aria-hidden="true" />
          Review all 7 blueprint sections above to unlock approval &amp; Workspace handoff.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-border-main bg-bg-secondary/60 p-3.5">
            <p className="font-semibold text-text-muted">{t.label}</p>
            <p className="mt-1 font-medium leading-relaxed text-text-main">{t.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
