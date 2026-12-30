"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, BookmarkCheck, Layers, Loader2, Search, Trash2 } from "lucide-react";
import type { BlueprintStatus, SavedBlueprintRecord } from "@/lib/blueprint/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SavedBlueprintsListProps {
  blueprints: SavedBlueprintRecord[];
  savingId: string | null;
  onSaveDraft: (id: string) => void;
  onRequestDelete: (bp: SavedBlueprintRecord) => void;
  onCreateNew: () => void;
  onOpenImport: () => void;
}

export function SavedBlueprintsList({
  blueprints,
  savingId,
  onSaveDraft,
  onRequestDelete,
  onCreateNew,
  onOpenImport,
}: SavedBlueprintsListProps) {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | BlueprintStatus>("all");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return blueprints.filter((b) => {
      if (!b || !b.id) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      const name = (b.projectContext?.projectName ?? "").toLowerCase();
      const domain = (b.projectContext?.domain ?? "").toLowerCase();
      const scope = (b.sections?.summary?.mvp_scope ?? "").toLowerCase();
      return name.includes(q) || domain.includes(q) || scope.includes(q);
    });
  }, [blueprints, query, statusFilter]);

  if (blueprints.length === 0) {
    return (
      <section className="mx-auto max-w-[680px] rounded-2xl border border-border-main bg-bg-card p-10 text-center shadow-[var(--shadow-card)]">
        <Layers className="mx-auto h-9 w-9 text-accent-primary" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-text-main">No saved blueprints yet</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Generate a technical blueprint from a validated idea or manual brief and save it here for quick access.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={onOpenImport}>Import from Project Validator</Button>
          <Button type="button" variant="secondary" onClick={onCreateNew}>Create new blueprint</Button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search saved blueprints..." className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["all", "saved", "approved", "draft"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setStatusFilter(f)}
              className={cn(
                "min-h-[36px] rounded-full border px-3 text-xs font-medium capitalize transition-colors",
                statusFilter === f
                  ? "border-accent-primary bg-accent-soft text-accent-primary"
                  : "border-border-main bg-bg-card text-text-secondary hover:text-text-main"
              )}
            >
              {f === "all" ? `All (${blueprints.length})` : f}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-border-main bg-bg-card p-8 text-center text-xs text-text-secondary">
          No blueprints match your current search or filter.
        </div>
      ) : (
        <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((bp, idx) => {
            const isDraft = bp.status === "draft";
            const isBusy = savingId === bp.id;
            return (
              <article key={bp.id} style={{ animationDelay: `${Math.min(idx, 6) * 50}ms` }} className="hp-fade-up hp-card-interactive flex flex-col justify-between gap-3 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)]">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-text-main">{bp.projectContext.projectName}</h2>
                    <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold capitalize text-accent-primary">
                      {bp.status} · Rev {bp.revision}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-text-secondary">{bp.sections.summary.mvp_scope}</p>
                  <p className="text-[11px] text-text-muted">{bp.projectContext.domain} · {bp.projectContext.teamSize} · {bp.projectContext.developmentTime}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-main pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button asChild size="sm"><Link href={`/project-builder/blueprint/${bp.id}`}>Open <ArrowRight className="h-3.5 w-3.5" /></Link></Button>
                    {isDraft ? (
                      <Button type="button" size="sm" variant="secondary" disabled={isBusy} onClick={() => onSaveDraft(bp.id)}>
                        {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bookmark className="h-3.5 w-3.5" />} Save
                      </Button>
                    ) : (
                      <span className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-accent-primary/30 bg-accent-soft px-2.5 text-[11px] font-semibold text-accent-primary">
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" /> Saved
                      </span>
                    )}
                    {bp.linkedProjectId && <Button asChild size="sm" variant="secondary"><Link href={`/project-workspace?projectId=${encodeURIComponent(bp.linkedProjectId)}`}>Workspace</Link></Button>}
                  </div>
                  <button type="button" aria-label={`Delete ${bp.projectContext.projectName}`} onClick={() => onRequestDelete(bp)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary hover:border-danger-border hover:text-danger-text"><Trash2 className="h-4 w-4" /></button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
