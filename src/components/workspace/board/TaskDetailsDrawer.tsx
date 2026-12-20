"use client";

import * as React from "react";
import Link from "next/link";
import { Layers, Trash2, X } from "lucide-react";
import type { WorkspaceActivityEvent, WorkspaceMember, WorkspaceTask, WorkspaceTaskComment, WorkspaceTaskPriority, WorkspaceTaskStatus, WorkspaceTaskSubtask } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TaskSubtasksComments } from "./TaskSubtasksComments";

interface TaskDetailsDrawerProps {
  task: WorkspaceTask | null;
  members: WorkspaceMember[];
  subtasks: WorkspaceTaskSubtask[];
  comments: WorkspaceTaskComment[];
  activities: WorkspaceActivityEvent[];
  blueprintId: string | null;
  canEdit: boolean;
  onClose: () => void;
  onSaveTask: (id: string, patch: Partial<WorkspaceTask>) => Promise<boolean>;
  onDeleteTask: (id: string) => Promise<void>;
  onAddSubtask: (taskId: string, title: string, position: number) => Promise<void>;
  onToggleSubtask: (id: string, done: boolean) => Promise<void>;
  onReorderSubtask: (id: string, position: number) => Promise<void>;
  onDeleteSubtask: (id: string) => Promise<void>;
  onAddComment: (taskId: string, taskTitle: string, body: string) => Promise<void>;
}

export function TaskDetailsDrawer(props: TaskDetailsDrawerProps) {
  const { task, members, subtasks, comments, activities, blueprintId, canEdit, onClose } = props;
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<WorkspaceTaskStatus>("todo");
  const [priority, setPriority] = React.useState<WorkspaceTaskPriority>("medium");
  const [assigneeId, setAssigneeId] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [estimate, setEstimate] = React.useState("");
  const [labelsRaw, setLabelsRaw] = React.useState("");
  const [isBlocked, setIsBlocked] = React.useState(false);
  const [blockedReason, setBlockedReason] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    if (!task) return;
    setTitle(task.title); setDescription(task.description); setStatus(task.status); setPriority(task.priority);
    setAssigneeId(task.assigneeId ?? ""); setDueDate(task.dueDate ?? "");
    setEstimate(task.estimateHours !== null ? String(task.estimateHours) : "");
    setLabelsRaw(task.labels.join(", ")); setIsBlocked(task.isBlocked); setBlockedReason(task.blockedReason ?? "");
    setErrorMsg(null);
    requestAnimationFrame(() => panelRef.current?.focus());
  }, [task]);

  React.useEffect(() => {
    if (!task) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [task, onClose]);

  if (!task) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || !title.trim()) return;
    if (isBlocked && !blockedReason.trim()) { setErrorMsg("Blocked reason is required when marking a task as Blocked."); return; }
    setErrorMsg(null); setIsSaving(true);
    const est = estimate.trim() ? Number(estimate) : null;
    const ok = await props.onSaveTask(task.id, {
      title: title.trim(), description: description.trim(), status, priority, assigneeId: assigneeId || null,
      dueDate: dueDate || null, estimateHours: est !== null && !Number.isNaN(est) ? est : null,
      labels: labelsRaw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12),
      isBlocked, blockedReason: isBlocked ? blockedReason.trim() : null,
    });
    setIsSaving(false);
    if (!ok) setErrorMsg("Unable to save changes. Please retry.");
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="task-drawer-title" className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1} className="hp-drawer-slide flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-border-main bg-bg-card p-6 shadow-2xl outline-none">
        <div className="flex items-start justify-between gap-3 border-b border-border-main pb-3">
          <div className="space-y-1">
            <h2 id="task-drawer-title" className="text-base font-bold text-text-main">Task details</h2>
            {task.source === "blueprint" && blueprintId && (
              <Link href={`/project-builder/blueprint/${encodeURIComponent(blueprintId)}#section-roadmap`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-primary hover:underline">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Blueprint source ({task.phase || "Roadmap"})
              </Link>
            )}
          </div>
          <button type="button" aria-label="Close task details" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
          <div className="space-y-1"><label htmlFor="td-title" className="font-semibold text-text-main">Title *</label><Input id="td-title" value={title} disabled={!canEdit} onChange={(e) => setTitle(e.target.value)} required /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <select aria-label="Status" value={status} disabled={!canEdit} onChange={(e) => setStatus(e.target.value as WorkspaceTaskStatus)} className="min-h-[42px] rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
              <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Completed</option>
            </select>
            <select aria-label="Priority" value={priority} disabled={!canEdit} onChange={(e) => setPriority(e.target.value as WorkspaceTaskPriority)} className="min-h-[42px] rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
              <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
            </select>
            <select aria-label="Assignee" value={assigneeId} disabled={!canEdit} onChange={(e) => setAssigneeId(e.target.value)} className="min-h-[42px] rounded-lg border border-border-main bg-input-bg px-2.5 text-text-main">
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input type="date" aria-label="Due date" value={dueDate} disabled={!canEdit} onChange={(e) => setDueDate(e.target.value)} />
            <Input type="number" step="0.5" min="0" aria-label="Estimate hours" placeholder="Hours" value={estimate} disabled={!canEdit} onChange={(e) => setEstimate(e.target.value)} />
            <Input aria-label="Labels" placeholder="Labels (comma-separated)" value={labelsRaw} disabled={!canEdit} onChange={(e) => setLabelsRaw(e.target.value)} />
          </div>
          <textarea aria-label="Description" rows={3} value={description} disabled={!canEdit} onChange={(e) => setDescription(e.target.value)} placeholder="Notes or implementation details..." className="w-full rounded-lg border border-border-main bg-input-bg p-3 text-xs text-text-main focus:border-accent-primary focus:outline-none" />

          <div className="space-y-2 rounded-xl border border-border-main bg-bg-secondary/60 p-3">
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-text-main">
              <input type="checkbox" checked={isBlocked} disabled={!canEdit} onChange={(e) => setIsBlocked(e.target.checked)} className="h-4 w-4 accent-accent-primary" />
              Mark as Blocked (requires reason)
            </label>
            {isBlocked && <Input value={blockedReason} disabled={!canEdit} onChange={(e) => setBlockedReason(e.target.value)} placeholder="Explain what is blocking this task..." aria-label="Blocked reason" />}
          </div>
          {errorMsg && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-3 py-2 text-danger-text">{errorMsg}</p>}
          {canEdit && (
            <div className="flex items-center justify-between pt-1">
              <Button type="button" variant="secondary" size="sm" onClick={() => { void props.onDeleteTask(task.id); onClose(); }} className="text-danger-text">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
              </Button>
              <Button type="submit" size="sm" disabled={isSaving || !title.trim()}>{isSaving ? "Saving..." : "Save changes"}</Button>
            </div>
          )}
        </form>

        <div className="mt-5">
          <TaskSubtasksComments
            taskId={task.id} taskTitle={task.title} subtasks={subtasks.filter((s) => s.taskId === task.id)}
            comments={comments.filter((c) => c.taskId === task.id)} activities={activities.filter((a) => a.entityId === task.id)}
            members={members} canEdit={canEdit} onAddSubtask={props.onAddSubtask} onToggleSubtask={props.onToggleSubtask}
            onReorderSubtask={props.onReorderSubtask} onDeleteSubtask={props.onDeleteSubtask} onAddComment={props.onAddComment}
          />
        </div>
      </div>
    </div>
  );
}
