"use client";

import * as React from "react";
import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Circle, Pencil, Plus, Trash2 } from "lucide-react";
import type { WorkspaceMilestone, WorkspaceTask } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TimelineMilestonesCardProps {
  milestones: WorkspaceMilestone[];
  tasks: WorkspaceTask[];
  canEdit: boolean;
  highlightedId: string | null;
  onToggle: (id: string, isCompleted: boolean) => Promise<void>;
  onCreate: (title: string, dueDate: string | null, phase: string | null) => Promise<void>;
  onUpdate: (id: string, patch: { title?: string; dueDate?: string | null; phase?: string | null; sort?: number }) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
}

export function TimelineMilestonesCard({
  milestones, tasks, canEdit, highlightedId, onToggle, onCreate, onUpdate, onDelete,
}: TimelineMilestonesCardProps) {
  const [newTitle, setNewTitle] = React.useState("");
  const [newDate, setNewDate] = React.useState("");
  const [newPhase, setNewPhase] = React.useState("");
  const [editId, setEditId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editDate, setEditDate] = React.useState("");

  const ordered = React.useMemo(
    () => [...milestones].sort((a, b) => a.sort - b.sort || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999")),
    [milestones]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 2) return;
    await onCreate(newTitle.trim(), newDate || null, newPhase.trim() || null);
    setNewTitle(""); setNewDate(""); setNewPhase("");
  };

  const handleSaveEdit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (editTitle.trim().length < 2) return;
    const ok = await onUpdate(id, { title: editTitle.trim(), dueDate: editDate || null });
    if (ok) setEditId(null);
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= ordered.length) return;
    const a = ordered[idx];
    const b = ordered[targetIdx];
    await Promise.all([
      onUpdate(a.id, { sort: targetIdx }),
      onUpdate(b.id, { sort: idx }),
    ]);
  };

  return (
    <section id="timeline-milestones" className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <h2 className="text-base font-bold text-text-main">Milestones ({ordered.length})</h2>
      {canEdit && (
        <form onSubmit={handleAdd} className="grid gap-2 sm:grid-cols-[1fr_140px_140px_auto]">
          <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Milestone title..." aria-label="Milestone title" />
          <Input value={newPhase} onChange={(e) => setNewPhase(e.target.value)} placeholder="Phase (optional)" aria-label="Milestone phase" />
          <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} aria-label="Milestone due date" />
          <Button type="submit" size="sm" disabled={newTitle.trim().length < 2}><Plus className="h-4 w-4" aria-hidden="true" /> Add</Button>
        </form>
      )}

      {ordered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-main p-6 text-center text-xs text-text-secondary">
          No milestones yet. Create one above to track project checkpoints.
        </p>
      ) : (
        <ul className="space-y-2.5 text-xs">
          {ordered.map((m, idx) => {
            const pName = (m.phase || m.title).trim();
            const pTasks = tasks.filter((t) => (t.phase ?? "") === pName);
            const doneCount = pTasks.filter((t) => t.status === "done").length;
            const lateCount = m.dueDate ? pTasks.filter((t) => t.status !== "done" && t.dueDate && t.dueDate > m.dueDate!).length : 0;
            const isEditing = editId === m.id;

            return (
              <li key={m.id} className={`rounded-xl border px-4 py-3 ${highlightedId === m.id ? "border-warning-border bg-warning-bg/40" : "border-border-main bg-bg-secondary/50"}`}>
                {isEditing ? (
                  <form onSubmit={(e) => void handleSaveEdit(e, m.id)} className="flex flex-wrap items-center gap-2">
                    <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} aria-label="Edit milestone title" className="flex-1" required />
                    <Input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} aria-label="Edit milestone date" className="w-auto" />
                    <Button type="submit" size="sm">Save</Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setEditId(null)}>Cancel</Button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button type="button" disabled={!canEdit} onClick={() => void onToggle(m.id, !m.isCompleted)} className="inline-flex min-h-[36px] items-center gap-2.5 text-left">
                      {m.isCompleted ? <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-primary" /> : <Circle className="h-4 w-4 shrink-0 text-text-muted" />}
                      <div>
                        <p className={`font-semibold ${m.isCompleted ? "line-through text-text-muted" : "text-text-main"}`}>{m.title}</p>
                        <p className="text-[11px] text-text-muted">{doneCount} of {pTasks.length} tasks done · {m.dueDate ?? "No date"}</p>
                      </div>
                    </button>

                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button type="button" aria-label="Move up" disabled={idx === 0} onClick={() => void moveOrder(idx, -1)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-main disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-label="Move down" disabled={idx === ordered.length - 1} onClick={() => void moveOrder(idx, 1)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-main disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-label={`Edit ${m.title}`} onClick={() => { setEditId(m.id); setEditTitle(m.title); setEditDate(m.dueDate ?? ""); }} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-main"><Pencil className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-label={`Delete ${m.title}`} onClick={() => void onDelete(m.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-danger-text"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </div>
                )}
                {lateCount > 0 && (
                  <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-warning-text">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Warning: {lateCount} task(s) in this phase end after {m.dueDate}.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
