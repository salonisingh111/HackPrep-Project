"use client";

import * as React from "react";
import Link from "next/link";
import { Layers } from "lucide-react";
import type { ImportableBlueprintSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface WorkspaceBlueprintSelectCardProps {
  blueprints: ImportableBlueprintSummary[];
  isPreparing: boolean;
  onConfirmImport: (blueprintId: string) => void;
}

export function WorkspaceBlueprintSelectCard({ blueprints, isPreparing, onConfirmImport }: WorkspaceBlueprintSelectCardProps) {
  const firstReady = blueprints.find((b) => b.status === "approved")?.id ?? "";
  const [selectedId, setSelectedId] = React.useState(firstReady);

  React.useEffect(() => {
    if (!selectedId && firstReady) setSelectedId(firstReady);
  }, [firstReady, selectedId]);

  const approvedList = blueprints.filter((b) => b.status === "approved");
  const isSelectionReady = !isPreparing && approvedList.some((b) => b.id === selectedId);

  return (
    <section style={{ animationDelay: "120ms" }} className="hp-hub-enter hp-hover-card flex flex-col justify-between gap-4 rounded-2xl border border-accent-primary/45 bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-text-main">Import from Technical Blueprint</h2>
          <span className="rounded-full border border-accent-primary/50 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary">
            Recommended
          </span>
        </div>
        <p className="text-xs text-text-secondary">
          Your approved blueprints are listed here. Draft blueprints cannot be imported.
        </p>

        {blueprints.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-main bg-bg-secondary/50 p-5 text-center text-xs text-text-secondary">
            You do not have any Technical Blueprints yet. Create and approve a blueprint first to import it here.
          </div>
        ) : (
          <ul className="space-y-2.5">
            {blueprints.map((bp) => {
              const isReady = bp.status === "approved";
              const isSelected = isReady && selectedId === bp.id;
              return (
                <li key={bp.id}>
                  <button
                    type="button"
                    disabled={!isReady}
                    onClick={() => { if (isReady) setSelectedId(bp.id); }}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                      isSelected
                        ? "border-accent-primary bg-accent-soft/35"
                        : isReady
                          ? "border-border-main bg-bg-secondary/55 hover:border-accent-primary/40"
                          : "cursor-not-allowed border-border-main bg-bg-secondary/35 opacity-75"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${isSelected ? "border-accent-primary" : "border-border-main"}`}>
                        {isSelected && <span className="h-2 w-2 rounded-full bg-accent-primary" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-text-main">{bp.projectName}</p>
                        <p className="truncate text-[11px] text-text-muted">
                          {isReady ? `Approved · Revision ${bp.revision} · ${bp.phaseCount} phases` : "Draft · not approved yet"}
                        </p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      isReady
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                        : "border-warning-border bg-warning-bg text-warning-text"
                    }`}>
                      {isReady ? "Ready" : "Not ready"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {blueprints.length > 0 && (
          <div className="rounded-xl border border-border-main bg-bg-secondary/60 px-3.5 py-2.5 text-xs text-text-secondary">
            Creates tasks, milestones, documents and a submission checklist. Nothing is created until you confirm.
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {blueprints.length > 0 && (
          <Button type="button" size="sm" disabled={!isSelectionReady} onClick={() => onConfirmImport(selectedId)} className="active:scale-[0.97]">
            <Layers className="h-4 w-4" aria-hidden="true" /> Import selected blueprint
          </Button>
        )}
        <Button asChild type="button" size="sm" variant={blueprints.length === 0 ? "primary" : "secondary"} className="active:scale-[0.97]">
          <Link href="/project-builder/blueprint">No approved blueprint? Open Technical Blueprint</Link>
        </Button>
      </div>
    </section>
  );
}
