"use client";

import * as React from "react";
import type { BlueprintSectionStatus, BlueprintSections } from "@/lib/blueprint/types";
import { cn } from "@/lib/utils";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface RoadmapSectionProps {
  roadmap: BlueprintSections["roadmap"];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onRegenerate: () => void;
}

export function RoadmapSection({
  roadmap,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onRegenerate,
}: RoadmapSectionProps) {
  const [hoveredPhase, setHoveredPhase] = React.useState<string | null>(null);
  const unitLabel = roadmap.unit === "hours" ? "Hour" : "Day";
  const total = Math.max(1, roadmap.total_time);
  const mid = Math.round(total / 2);

  const activeDeps = new Set(
    hoveredPhase ? roadmap.phases.find((p) => p.name === hoveredPhase)?.depends_on ?? [] : []
  );

  return (
    <section
      id="bp-roadmap"
      aria-labelledby="bp-road-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={5}
        title="Development roadmap"
        headingId="bp-road-h"
        tagText={`${roadmap.total_time} ${roadmap.unit}`}
        status={status}
        isOutdated={isOutdated}
        isRegenerating={isRegenerating}
        isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed}
        onRegenerate={onRegenerate}
      />

      <div className="flex justify-between text-[11px] font-medium text-text-muted">
        <span>{unitLabel} {roadmap.unit === "hours" ? 0 : 1}</span>
        <span>{unitLabel} {mid}</span>
        <span>{unitLabel} {total}</span>
      </div>

      <ul className="divide-y divide-border-main">
        {roadmap.phases.map((phase, idx) => {
          const leftPct = Math.max(0, Math.min(90, (phase.start / total) * 100));
          const widthPct = Math.max(10, Math.min(100 - leftPct, ((phase.end - phase.start) / total) * 100));
          const isDepHighlight = activeDeps.has(phase.name);

          return (
            <li
              key={phase.name}
              onMouseEnter={() => setHoveredPhase(phase.name)}
              onMouseLeave={() => setHoveredPhase(null)}
              className="grid items-center gap-3 py-3 text-xs sm:grid-cols-[200px_1fr]"
            >
              <div>
                <p className="font-semibold text-text-main">{phase.name}</p>
                <p className="text-[11px] text-text-muted">
                  {phase.depends_on.length > 0 ? `Needs ${phase.depends_on.join(", ")}` : `${phase.tasks.length} tasks`} · {unitLabel} {phase.start}–{phase.end}
                </p>
              </div>

              <div className="relative h-8 rounded-lg bg-bg-secondary/60">
                <div
                  className={cn(
                    "hp-bar-grow absolute top-1 bottom-1 flex items-center overflow-hidden rounded-lg border px-2.5 text-[11px] font-medium transition-colors",
                    isDepHighlight
                      ? "border-accent-primary bg-accent-soft text-accent-primary"
                      : "border-accent-primary/45 bg-bg-card text-text-main"
                  )}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%`, animationDelay: `${idx * 100}ms` }}
                  title={`${phase.expected_outcome} (${unitLabel} ${phase.start}–${phase.end})`}
                >
                  <span className="truncate">{phase.expected_outcome}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-text-muted">{roadmap.parallel_note}</p>
    </section>
  );
}
