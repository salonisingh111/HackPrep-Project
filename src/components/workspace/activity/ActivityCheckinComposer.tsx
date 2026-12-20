"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Pencil, Send } from "lucide-react";
import type { WorkspaceCheckin, WorkspaceTask } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ActivityCheckinComposerProps {
  todayCheckin: WorkspaceCheckin | null;
  tasks: WorkspaceTask[];
  canEdit: boolean;
  onSubmitCheckin: (did: string, next: string, blockers: string | null) => Promise<WorkspaceCheckin | null>;
  onMarkTaskBlocked: (taskId: string, blockedReason: string) => Promise<boolean>;
  onHighlightCheckin: (checkinId: string) => void;
}

export function ActivityCheckinComposer({
  todayCheckin, tasks, canEdit, onSubmitCheckin, onMarkTaskBlocked, onHighlightCheckin,
}: ActivityCheckinComposerProps) {
  const [did, setDid] = React.useState(todayCheckin?.did ?? "");
  const [next, setNext] = React.useState(todayCheckin?.next ?? "");
  const [blockers, setBlockers] = React.useState(todayCheckin?.blockers ?? "");
  const [isEditing, setIsEditing] = React.useState(!todayCheckin);
  const [isCollapsing, setIsCollapsing] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const [blockerOffer, setBlockerOffer] = React.useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = React.useState("");

  const unblockedTasks = React.useMemo(() => tasks.filter((t) => !t.isBlocked && t.status !== "done"), [tasks]);

  React.useEffect(() => {
    if (todayCheckin && !isEditing) {
      setDid(todayCheckin.did);
      setNext(todayCheckin.next);
      setBlockers(todayCheckin.blockers ?? "");
    }
  }, [todayCheckin, isEditing]);

  React.useEffect(() => {
    if (blockerOffer && !selectedTaskId && unblockedTasks[0]?.id) setSelectedTaskId(unblockedTasks[0].id);
  }, [blockerOffer, selectedTaskId, unblockedTasks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || did.trim().length < 2 || next.trim().length < 2) return;
    const trimmedBlocker = blockers.trim();
    setIsBusy(true);
    const saved = await onSubmitCheckin(did.trim(), next.trim(), trimmedBlocker || null);
    setIsBusy(false);
    if (!saved) return;

    setIsCollapsing(true);
    onHighlightCheckin(saved.id);
    if (trimmedBlocker && unblockedTasks.length > 0) setBlockerOffer(trimmedBlocker);
    setTimeout(() => {
      setIsCollapsing(false);
      setIsEditing(false);
    }, 220);
  };

  const handleBlockTask = async () => {
    if (!selectedTaskId || !blockerOffer) return;
    setIsBusy(true);
    await onMarkTaskBlocked(selectedTaskId, blockerOffer);
    setIsBusy(false);
    setBlockerOffer(null);
  };

  return (
    <section className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-text-main">Daily Check-in</h2>
          <p className="text-xs text-text-secondary">One check-in per member per day · editing allowed until midnight.</p>
        </div>
        {todayCheckin && !isEditing && canEdit && (
          <Button type="button" size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit today&apos;s check-in
          </Button>
        )}
      </div>

      {!canEdit ? (
        <p className="rounded-xl border border-border-main bg-bg-secondary/60 px-4 py-3 text-xs text-text-secondary">Read-only viewer role — check-in posting is disabled.</p>
      ) : todayCheckin && !isEditing ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-accent-primary/30 bg-accent-soft/25 p-3.5 text-xs text-text-main">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
          <div className="min-w-0 space-y-0.5">
            <p className="font-semibold">Today&apos;s check-in posted</p>
            <p className="truncate text-text-secondary">Did: {todayCheckin.did} · Next: {todayCheckin.next}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={`hp-composer-collapse space-y-2.5 text-xs ${isCollapsing ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"}`}>
          <Input value={did} onChange={(e) => setDid(e.target.value)} placeholder="What I did today..." aria-label="What I did" required />
          <Input value={next} onChange={(e) => setNext(e.target.value)} placeholder="What I plan next..." aria-label="What I plan next" required />
          <Input value={blockers} onChange={(e) => setBlockers(e.target.value)} placeholder="Blockers (optional)" aria-label="Blockers" />
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" size="sm" disabled={isBusy || did.trim().length < 2 || next.trim().length < 2}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" /> {todayCheckin ? "Save check-in" : "Post check-in"}
            </Button>
            {todayCheckin && (
              <Button type="button" size="sm" variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
            )}
          </div>
        </form>
      )}

      {blockerOffer && unblockedTasks.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-warning-border bg-warning-bg p-3.5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold text-warning-text">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> Mark a related task as Blocked?
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Select task to mark blocked" value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)} className="min-h-[40px] flex-1 rounded-lg border border-border-main bg-input-bg px-2.5 text-xs text-text-main">
              {unblockedTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <Button type="button" size="sm" disabled={isBusy || !selectedTaskId} onClick={() => void handleBlockTask()}>Mark Blocked</Button>
            <Button type="button" size="sm" variant="secondary" onClick={() => setBlockerOffer(null)}>Dismiss</Button>
          </div>
        </div>
      )}
    </section>
  );
}
