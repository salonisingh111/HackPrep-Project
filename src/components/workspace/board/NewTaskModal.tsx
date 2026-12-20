"use client";

import * as React from "react";
import { X } from "lucide-react";
import type { WorkspaceMember, WorkspaceTaskPriority, WorkspaceTaskStatus } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NewTaskModalProps {
  isOpen: boolean;
  members: WorkspaceMember[];
  onClose: () => void;
  onCreate: (input: {
    title: string;
    description: string;
    status: WorkspaceTaskStatus;
    priority: WorkspaceTaskPriority;
    assigneeId: string | null;
    dueDate: string | null;
    estimateHours: number | null;
    labels: string[];
  }) => Promise<void>;
}

export function NewTaskModal({ isOpen, members, onClose, onCreate }: NewTaskModalProps) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<WorkspaceTaskStatus>("todo");
  const [priority, setPriority] = React.useState<WorkspaceTaskPriority>("medium");
  const [assigneeId, setAssigneeId] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [estimate, setEstimate] = React.useState("");
  const [labelsRaw, setLabelsRaw] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsBusy(true);
    const labels = labelsRaw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12);
    const parsedEst = estimate.trim() ? Number(estimate) : null;
    await onCreate({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
      estimateHours: parsedEst !== null && !Number.isNaN(parsedEst) ? parsedEst : null,
      labels,
    });
    setIsBusy(false);
    setTitle(""); setDescription(""); setEstimate(""); setLabelsRaw("");
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="new-task-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-border-main pb-3">
          <h2 id="new-task-title" className="text-base font-bold text-text-main">New task</h2>
          <button type="button" aria-label="Close modal" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main text-text-secondary hover:text-text-main">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label htmlFor="nt-title" className="font-semibold text-text-main">Title *</label>
            <Input id="nt-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" required autoFocus />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="nt-status" className="font-semibold text-text-main">Column</label>
              <select id="nt-status" value={status} onChange={(e) => setStatus(e.target.value as WorkspaceTaskStatus)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Completed</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="nt-prio" className="font-semibold text-text-main">Priority</label>
              <select id="nt-prio" value={priority} onChange={(e) => setPriority(e.target.value as WorkspaceTaskPriority)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="nt-assignee" className="font-semibold text-text-main">Assignee</label>
              <select id="nt-assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="min-h-[44px] w-full rounded-lg border border-border-main bg-input-bg px-3 text-text-main">
                <option value="">Unassigned</option>
                {members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="nt-due" className="font-semibold text-text-main">Due date</label>
              <Input id="nt-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label htmlFor="nt-est" className="font-semibold text-text-main">Estimate (h)</label>
              <Input id="nt-est" type="number" min="0" step="0.5" value={estimate} onChange={(e) => setEstimate(e.target.value)} placeholder="e.g. 2.5" />
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="nt-labels" className="font-semibold text-text-main">Labels (comma-separated)</label>
            <Input id="nt-labels" value={labelsRaw} onChange={(e) => setLabelsRaw(e.target.value)} placeholder="frontend, api, auth" />
          </div>
          <div className="space-y-1">
            <label htmlFor="nt-desc" className="font-semibold text-text-main">Description</label>
            <textarea id="nt-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-border-main bg-input-bg p-3 text-xs text-text-main focus:border-accent-primary focus:outline-none" />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-border-main pt-3">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={isBusy || !title.trim()}>{isBusy ? "Creating..." : "Create task"}</Button>
        </div>
      </form>
    </div>
  );
}
