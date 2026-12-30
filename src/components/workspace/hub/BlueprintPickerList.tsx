"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import type { ImportableBlueprintSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface BlueprintPickerListProps {
  blueprints: ImportableBlueprintSummary[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function BlueprintPickerList({
  blueprints,
  selectedId,
  onSelect,
}: BlueprintPickerListProps) {
  const hasApproved = blueprints.some((b) => b.status === "approved");

  if (blueprints.length === 0) {
    return (
      <div className="space-y-3 rounded-xl border border-dashed border-border-main bg-bg-secondary/40 p-6 text-center text-xs text-text-secondary">
        <p className="font-medium text-text-main">No blueprints found yet</p>
        <p>Create and approve a blueprint in Technical Blueprint first to import its tasks and milestones here.</p>
        <Button asChild size="sm">
          <Link href="/project-builder/blueprint">Open Technical Blueprint</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="space-y-2" aria-label="Your Technical Blueprints">
        {blueprints.map((bp) => {
          const isApproved = bp.status === "approved";
          const isSelected = isApproved && selectedId === bp.id;
          return (
            <li key={bp.id}>
              <button
                type="button"
                disabled={!isApproved}
                onClick={() => { if (isApproved) onSelect(bp.id); }}
                className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                  isSelected
                    ? "border-accent-primary bg-accent-soft/45"
                    : isApproved
                      ? "border-border-main bg-bg-secondary/50 hover:border-accent-primary/45"
                      : "cursor-not-allowed border-border-main bg-bg-secondary/25 opacity-65"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${isSelected ? "border-accent-primary" : "border-border-main"}`}>
                    {isSelected && <span className="h-2 w-2 rounded-full bg-accent-primary" />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-text-main">{bp.projectName}</p>
                    <p className="truncate text-[11px] text-text-muted">
                      {isApproved ? `Rev ${bp.revision} · ${bp.phaseCount} phases · ${bp.taskCount} tasks` : "Draft blueprint · Approve before importing"}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                  isApproved
                    ? "border-emerald-600/30 bg-[var(--status-completed-bg)] text-[var(--status-completed-fg)]"
                    : "border-border-main bg-[var(--status-draft-bg)] text-[var(--status-draft-fg)]"
                }`}>
                  {!isApproved && <Lock className="h-2.5 w-2.5" aria-hidden="true" />}
                  {isApproved ? "Approved" : "Draft"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {!hasApproved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-xs text-warning-text">
          <span>Approve a draft blueprint in Technical Blueprint to unlock importing.</span>
          <Link href="/project-builder/blueprint" className="font-semibold underline hover:opacity-80">
            Open Technical Blueprint
          </Link>
        </div>
      )}
    </div>
  );
}
