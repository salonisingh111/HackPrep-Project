"use client";

import * as React from "react";
import { FolderOpen, Pencil, Search, ShieldCheck, Trash2 } from "lucide-react";
import type { SavedValidationRecord } from "@/lib/project-validator/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SavedReportsTabProps {
  records: SavedValidationRecord[];
  deletingId: string | null;
  onOpenRecord: (record: SavedValidationRecord) => void;
  onRenameRecord: (id: string, nextName: string) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onStartNew: () => void;
}

export function SavedReportsTab({
  records,
  deletingId,
  onOpenRecord,
  onRenameRecord,
  onDeleteRecord,
  onStartNew,
}: SavedReportsTabProps) {
  const [query, setQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<"recent" | "name">("recent");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draftName, setDraftName] = React.useState("");
  const [confirmDelete, setConfirmDelete] = React.useState<SavedValidationRecord | null>(null);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = records.filter(
      (r) => !q || r.input.projectName.toLowerCase().includes(q) || r.input.domain.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) =>
      sortBy === "name"
        ? a.input.projectName.localeCompare(b.input.projectName)
        : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [records, query, sortBy]);

  if (records.length === 0) {
    return (
      <section className="mx-auto max-w-[760px] rounded-2xl border border-border-main bg-bg-card p-10 text-center shadow-[var(--shadow-card)]">
        <ShieldCheck className="mx-auto h-8 w-8 text-accent-primary" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-text-main">No saved validation reports yet</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Run your first project validation to review readiness checks, risks, and your build plan.
        </p>
        <Button type="button" className="mt-5" onClick={onStartNew}>Start New Validation</Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[960px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card p-4 shadow-[var(--shadow-card)]">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search saved reports by name or domain..." className="pl-9" />
        </div>
        <select
          aria-label="Sort saved reports"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "recent" | "name")}
          className="min-h-[44px] rounded-lg border border-border-main bg-input-bg px-3 text-xs font-medium text-text-main focus:border-accent-primary focus:outline-none"
        >
          <option value="recent">Sort: Most recent</option>
          <option value="name">Sort: Project name</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-border-main bg-bg-card p-8 text-center text-sm text-text-secondary">
          No reports matched &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((rec, idx) => (
            <li key={rec.id} style={{ animationDelay: `${Math.min(idx, 6) * 50}ms` }} className="hp-fade-up hp-card-interactive flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-main bg-bg-card p-4 shadow-[var(--shadow-card)]">
              <div className="min-w-[240px] flex-1 space-y-1">
                {editingId === rec.id ? (
                  <div className="flex items-center gap-2">
                    <Input value={draftName} onChange={(e) => setDraftName(e.target.value)} className="h-9 text-xs" />
                    <Button type="button" size="sm" onClick={async () => { await onRenameRecord(rec.id, draftName); setEditingId(null); }}>Save</Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-text-main">{rec.input.projectName}</span>
                    <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-secondary">{rec.input.domain}</span>
                    <span className="rounded-full border border-accent-primary/30 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-primary">{rec.report.verdict.label}</span>
                  </div>
                )}
                <p className="text-xs text-text-muted">
                  Revision {rec.revision} · <span className="capitalize">{rec.status}</span> · Updated {new Date(rec.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => onOpenRecord(rec)}>
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" /> Open
                </Button>
                <button type="button" aria-label={`Rename ${rec.input.projectName}`} onClick={() => { setEditingId(rec.id); setDraftName(rec.input.projectName); }} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary hover:text-text-main">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" aria-label={`Delete ${rec.input.projectName}`} disabled={deletingId === rec.id} onClick={() => setConfirmDelete(rec)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary hover:border-danger-border hover:text-danger-text disabled:opacity-50">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {confirmDelete && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-[420px] rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
            <h3 className="text-base font-bold text-text-main">Delete validation report?</h3>
            <p className="mt-1.5 text-sm text-text-secondary">
              This will permanently remove &ldquo;{confirmDelete.input.projectName}&rdquo; and its revisions from Supabase.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button type="button" size="sm" className="bg-rose-600 text-white hover:bg-rose-700" onClick={async () => { await onDeleteRecord(confirmDelete.id); setConfirmDelete(null); }}>Delete permanently</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
