"use client";

import Link from "next/link";
import { AlertTriangle, Calendar, Scissors } from "lucide-react";
import type { TimelineConflict } from "./timeline-utils";
import { Button } from "@/components/ui/button";

interface TimelineRiskPanelProps {
  projectId: string;
  conflicts: TimelineConflict[];
  onFocusMilestone: (milestoneId?: string) => void;
}

export function TimelineRiskPanel({ projectId, conflicts, onFocusMilestone }: TimelineRiskPanelProps) {
  if (conflicts.length === 0) return null;

  return (
    <section role="region" aria-label="Deadline risk panel" className="hp-fade-up space-y-3 rounded-2xl border border-warning-border bg-warning-bg/70 p-5 text-xs shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-warning-text">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          Deadline Risks Detected ({conflicts.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={() => onFocusMilestone(conflicts.find((c) => c.milestoneId)?.milestoneId)}>
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> Move milestone date
          </Button>
          <Button asChild size="sm" variant="secondary">
            <Link href={`/workspace/${encodeURIComponent(projectId)}/board?priority=low`}>
              <Scissors className="h-3.5 w-3.5" aria-hidden="true" /> Reduce scope
            </Link>
          </Button>
        </div>
      </div>

      <ul className="space-y-1.5 text-warning-text">
        {conflicts.map((c) => (
          <li key={c.id} className="rounded-xl border border-warning-border/50 bg-bg-card/65 px-3.5 py-2 font-medium text-text-main">
            {c.message}
          </li>
        ))}
      </ul>
    </section>
  );
}
