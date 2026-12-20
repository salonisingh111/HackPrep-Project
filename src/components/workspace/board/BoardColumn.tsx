"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import type {
  WorkspaceMember,
  WorkspaceTask,
  WorkspaceTaskComment,
  WorkspaceTaskStatus,
  WorkspaceTaskSubtask,
} from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BoardTaskCard } from "./BoardTaskCard";

interface BoardColumnProps {
  status: WorkspaceTaskStatus;
  label: string;
  tasks: WorkspaceTask[];
  members: WorkspaceMember[];
  subtasks: WorkspaceTaskSubtask[];
  comments: WorkspaceTaskComment[];
  blueprintId: string | null;
  canEdit: boolean;
  draggingId: string | null;
  settledId: string | null;
  dropIndex: number | null;
  isStaggeredOnMount: boolean;
  onOpenTask: (taskId: string, triggerEl: HTMLElement) => void;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
  onDragOverSlot: (idx: number) => void;
  onDropAt: (status: WorkspaceTaskStatus, idx: number, draggedTaskId?: string) => void;
  onMoveTo: (task: WorkspaceTask, targetStatus: WorkspaceTaskStatus) => void;
  onInlineCreate: (status: WorkspaceTaskStatus, title: string) => Promise<void>;
}

export function BoardColumn({
  status, label, tasks, members, subtasks, comments, blueprintId, canEdit,
  draggingId, settledId, dropIndex, isStaggeredOnMount,
  onOpenTask, onDragStart, onDragEnd, onDragOverSlot, onDropAt, onMoveTo, onInlineCreate,
}: BoardColumnProps) {
  const [isAdding, setIsAdding] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    const t = draftTitle.trim();
    setDraftTitle("");
    setIsAdding(false);
    await onInlineCreate(status, t);
  };

  return (
    <section
      aria-label={label}
      onDragOver={(e) => {
        if (!canEdit) return;
        e.preventDefault();
        if (dropIndex === null) onDragOverSlot(tasks.length);
      }}
      onDrop={(e) => {
        if (!canEdit) return;
        e.preventDefault();
        const dtId = e.dataTransfer.getData("text/plain") || undefined;
        onDropAt(status, dropIndex ?? tasks.length, dtId);
      }}
      className="flex flex-col gap-3 rounded-2xl border border-border-main bg-bg-secondary/55 p-4 shadow-[var(--shadow-card)]"
    >
      <header className="flex items-center justify-between border-b border-border-main pb-2.5">
        <h2 className="text-sm font-bold text-text-main">{label}</h2>
        <span key={tasks.length} className="hp-count-fade rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-xs font-semibold text-text-secondary">
          {tasks.length}
        </span>
      </header>

      <div className="space-y-2.5">
        {tasks.length === 0 && dropIndex === null && (
          <p className="rounded-xl border border-dashed border-border-main bg-bg-card/50 p-6 text-center text-xs text-text-muted">
            No tasks in {label}
          </p>
        )}

        {tasks.map((task, idx) => {
          const tSubs = subtasks.filter((s) => s.taskId === task.id);
          const tComms = comments.filter((c) => c.taskId === task.id).length;
          const assignee = task.assigneeId ? (members.find((m) => m.userId === task.assigneeId) ?? null) : null;
          return (
            <React.Fragment key={task.id}>
              {dropIndex === idx && draggingId && draggingId !== task.id && (
                <div className="hp-drop-slot-pulse h-12 rounded-xl border-2 border-dashed border-accent-primary bg-accent-soft/40" />
              )}
              <BoardTaskCard
                task={task}
                index={idx}
                assignee={assignee}
                blueprintId={blueprintId}
                subtaskDone={tSubs.filter((s) => s.done).length}
                subtaskTotal={tSubs.length}
                commentCount={tComms}
                canEdit={canEdit}
                isDragging={draggingId === task.id}
                isSettled={settledId === task.id}
                isStaggeredOnMount={isStaggeredOnMount}
                onOpen={(el) => onOpenTask(task.id, el)}
                onDragStart={() => onDragStart(task.id)}
                onDragEnd={onDragEnd}
                onDragOverCard={(e) => { if (!canEdit) return; e.preventDefault(); e.stopPropagation(); onDragOverSlot(idx); }}
                onMoveTo={(target) => onMoveTo(task, target)}
              />
            </React.Fragment>
          );
        })}

        {dropIndex !== null && dropIndex >= tasks.length && draggingId && (
          <div className="hp-drop-slot-pulse h-12 rounded-xl border-2 border-dashed border-accent-primary bg-accent-soft/40" />
        )}
      </div>

      {canEdit && (
        isAdding ? (
          <form onSubmit={handleAdd} className="space-y-2 rounded-xl border border-border-main bg-bg-card p-3">
            <Input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="Task title..." aria-label={`Add task to ${label}`} autoFocus />
            <div className="flex justify-end gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={!draftTitle.trim()}>Add task</Button>
            </div>
          </form>
        ) : (
          <button type="button" onClick={() => setIsAdding(true)} className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-main bg-bg-card/60 text-xs font-semibold text-text-secondary hover:border-accent-primary/50 hover:text-text-main">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add task
          </button>
        )
      )}
    </section>
  );
}
