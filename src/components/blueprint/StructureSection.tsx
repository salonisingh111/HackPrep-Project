"use client";

import * as React from "react";
import type { BlueprintSectionStatus, BlueprintSections } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SectionHeaderBar } from "./SectionHeaderBar";

interface StructureSectionProps {
  structure: BlueprintSections["structure"];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onUpdateStructure: (next: BlueprintSections["structure"]) => void;
  onRegenerate: () => void;
}

export function StructureSection({
  structure,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onUpdateStructure,
  onRegenerate,
}: StructureSectionProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(structure);

  React.useEffect(() => {
    setDraft(structure);
  }, [structure]);

  return (
    <section
      id="bp-structure"
      aria-labelledby="bp-struct-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={7}
        title="Project structure"
        headingId="bp-struct-h"
        tagText={structure.complexity_label}
        status={status}
        isOutdated={isOutdated}
        isEditing={isEditing}
        isRegenerating={isRegenerating}
        isReadOnly={isReadOnly}
        onMarkReviewed={onMarkReviewed}
        onToggleEdit={() => setIsEditing((p) => !p)}
        onRegenerate={onRegenerate}
      />

      {isEditing ? (
        <div className="space-y-2 text-xs">
          {draft.tree.map((row, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-2">
              <Input aria-label="Folder path" value={row.path} onChange={(e) => setDraft({ ...draft, tree: draft.tree.map((x, i) => (i === idx ? { ...x, path: e.target.value } : x)) })} className="font-mono text-xs" />
              <Input aria-label="Folder purpose" value={row.purpose} onChange={(e) => setDraft({ ...draft, tree: draft.tree.map((x, i) => (i === idx ? { ...x, purpose: e.target.value } : x)) })} className="text-xs" />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <Button type="button" size="sm" onClick={() => { onUpdateStructure(draft); setIsEditing(false); }}>Apply</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => { setDraft(structure); setIsEditing(false); }}>Cancel</Button>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border-main rounded-xl border border-border-main bg-bg-secondary/50 px-4 text-xs">
          {structure.tree.map((entry, idx) => (
            <li key={`${entry.path}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <code className="font-mono font-semibold text-text-main">{entry.path}</code>
              <span className="text-text-secondary">{entry.purpose}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
