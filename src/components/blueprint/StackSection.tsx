"use client";

import * as React from "react";
import type {
  BlueprintSectionStatus,
  StackGroupKey,
  StackRecommendationItem,
} from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SectionHeaderBar } from "./SectionHeaderBar";

const GROUP_LABELS: Record<StackGroupKey, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  apis_services: "APIs and services",
  authentication: "Authentication",
  hosting: "Hosting",
};

interface StackSectionProps {
  items: StackRecommendationItem[];
  status: BlueprintSectionStatus;
  isOutdated: boolean;
  isRegenerating: boolean;
  isHighlighted: boolean;
  isReadOnly: boolean;
  onMarkReviewed: () => void;
  onUpdateItems: (next: StackRecommendationItem[]) => void;
  onRegenerate: () => void;
}

export function StackSection({
  items,
  status,
  isOutdated,
  isRegenerating,
  isHighlighted,
  isReadOnly,
  onMarkReviewed,
  onUpdateItems,
  onRegenerate,
}: StackSectionProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(items);

  React.useEffect(() => {
    setDraft(items);
  }, [items]);

  const updateRow = (idx: number, patch: Partial<StackRecommendationItem>) => {
    setDraft((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  return (
    <section
      id="bp-stack"
      aria-labelledby="bp-stack-h"
      className={cn(
        "space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] transition-opacity duration-200",
        isRegenerating && "opacity-60",
        isHighlighted && "hp-changed-flash"
      )}
    >
      <SectionHeaderBar
        num={1}
        title="Technology stack"
        headingId="bp-stack-h"
        tagText="Required and optional marked"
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
        <div className="space-y-3">
          {draft.map((item, idx) => (
            <div key={`${item.group}-${idx}`} className="grid gap-2 rounded-xl border border-border-main bg-bg-secondary/60 p-3 text-xs sm:grid-cols-2">
              <Input aria-label="Technology name" value={item.name} onChange={(e) => updateRow(idx, { name: e.target.value })} />
              <Input aria-label="Alternative" value={item.alternative ?? ""} onChange={(e) => updateRow(idx, { alternative: e.target.value || null })} placeholder="Alternative (optional)" />
              <Input aria-label="Purpose" value={item.purpose} onChange={(e) => updateRow(idx, { purpose: e.target.value })} className="sm:col-span-2" />
              <Input aria-label="Why here" value={item.why_here} onChange={(e) => updateRow(idx, { why_here: e.target.value })} className="sm:col-span-2" />
            </div>
          ))}
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={() => { onUpdateItems(draft); setIsEditing(false); }}>Apply</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => { setDraft(items); setIsEditing(false); }}>Cancel</Button>
          </div>
        </div>
      ) : (
        <dl className="divide-y divide-border-main">
          {items.map((item, idx) => (
            <div key={`${item.group}-${idx}`} className="grid gap-2 py-4 first:pt-1 last:pb-1 sm:grid-cols-[180px_1fr]">
              <dt className="text-xs font-medium text-text-secondary">{GROUP_LABELS[item.group]}</dt>
              <dd className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-text-main">{item.name}</span>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", item.required ? "border-accent-primary/40 bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary")}>
                    {item.required ? "Required" : "Optional"}
                  </span>
                </div>
                <p className="text-text-secondary">{item.purpose}</p>
                <p className="text-text-main"><strong>Why here:</strong> {item.why_here}</p>
                {item.alternative && <p className="text-text-muted"><strong>Alternative:</strong> {item.alternative}</p>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
