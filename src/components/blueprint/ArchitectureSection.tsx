"use client";

import * as React from "react";
import type { BlueprintSectionStatus, BlueprintSections } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArchitectureSvg } from "./ArchitectureSvg";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface ArchitectureSectionProps {
  architecture: BlueprintSections["architecture"];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onUpdateArchitecture: (next: BlueprintSections["architecture"]) => void;
  onRegenerate: () => void;
}

export function ArchitectureSection({
  architecture,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onUpdateArchitecture,
  onRegenerate,
}: ArchitectureSectionProps) {
  const [viewMode, setViewMode] = React.useState<"diagram" | "list">("diagram");
  const [isEditing, setIsEditing] = React.useState(false);
  const [stepsText, setStepsText] = React.useState(architecture.data_flow_steps.join("\n"));

  React.useEffect(() => {
    setStepsText(architecture.data_flow_steps.join("\n"));
  }, [architecture.data_flow_steps]);

  return (
    <section
      id="bp-architecture"
      aria-labelledby="bp-arch-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={2}
        title="System architecture"
        headingId="bp-arch-h"
        tagText="Project-specific"
        status={status}
        isOutdated={isOutdated}
        isEditing={isEditing}
        isRegenerating={isRegenerating}
        isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed}
        onToggleEdit={() => setIsEditing((p) => !p)}
        onRegenerate={onRegenerate}
      />

      <div className="flex justify-end">
        <div className="inline-flex rounded-lg border border-border-main bg-bg-secondary p-0.5 text-xs">
          <button type="button" onClick={() => setViewMode("diagram")} className={cn("rounded-md px-2.5 py-1 font-medium", viewMode === "diagram" ? "bg-bg-card text-accent-primary" : "text-text-secondary")}>Diagram</button>
          <button type="button" onClick={() => setViewMode("list")} className={cn("rounded-md px-2.5 py-1 font-medium", viewMode === "list" ? "bg-bg-card text-accent-primary" : "text-text-secondary")}>List view</button>
        </div>
      </div>

      {viewMode === "diagram" ? (
        <ArchitectureSvg nodes={architecture.nodes} edges={architecture.edges} />
      ) : (
        <ul className="space-y-2 text-xs">
          {architecture.edges.map((e, i) => (
            <li key={i} className="rounded-xl border border-border-main bg-bg-secondary/60 px-3 py-2 text-text-main">
              <strong>{e.from}</strong> → <strong>{e.to}</strong> ({e.label}) {e.optional ? "· Optional" : ""}
            </li>
          ))}
        </ul>
      )}

      {isEditing ? (
        <div className="space-y-2 text-xs">
          <label htmlFor="arch-steps-edit" className="font-semibold text-text-main">Data flow steps (one per line)</label>
          <textarea
            id="arch-steps-edit"
            rows={4}
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            className="flex w-full rounded-lg border border-border-main bg-input-bg p-3 text-xs text-text-main"
          />
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={() => { onUpdateArchitecture({ ...architecture, data_flow_steps: stepsText.split("\n").map((s) => s.trim()).filter(Boolean) }); setIsEditing(false); }}>Apply</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <ol className="list-decimal space-y-1 pl-5 text-xs text-text-secondary">
          {architecture.data_flow_steps.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      )}
    </section>
  );
}
