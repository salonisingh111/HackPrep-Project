"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { WorkspaceTaskItem } from "@/lib/workspace/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface WorkspaceTasksBoardProps {
  workspaceId: string;
  tasks: WorkspaceTaskItem[];
  teamMembers: { userId: string; fullName: string }[];
  onRefresh: () => void;
  onError: (msg: string) => void;
}

const COLUMNS: readonly { key: WorkspaceTaskItem["status"]; label: string }[] = [
  { key: "todo", label: "To Do" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

export function WorkspaceTasksBoard({ workspaceId, tasks, teamMembers, onRefresh, onError }: WorkspaceTasksBoardProps) {
  const [title, setTitle] = React.useState("");
  const [priority, setPriority] = React.useState<"low" | "medium" | "high">("medium");
  const [assigneeId, setAssigneeId] = React.useState(teamMembers[0]?.userId ?? "");
  const [isBusy, setIsBusy] = React.useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsBusy(true);
    try {
      const res = await fetch("/api/workspace/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, title, priority, assigneeId }),
      });
      const json = (await res.json()) as { error: string | null };
      if (!res.ok || json.error) { onError(json.error ?? "Failed to add task."); return; }
      setTitle("");
      onRefresh();
    } catch { onError("Network error while adding task."); }
    finally { setIsBusy(false); }
  };

  const handleStatus = async (id: string, status: WorkspaceTaskItem["status"]) => {
    const res = await fetch("/api/workspace/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) { onError("Failed to update task."); return; }
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch("/api/workspace/tasks", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) { onError("Failed to delete task."); return; }
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-border-main bg-bg-card p-4 sm:grid-cols-[1.5fr_140px_180px_auto]">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add task title..." aria-label="Task title" disabled={isBusy} />
        <select value={priority} onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")} aria-label="Task priority" className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} aria-label="Task assignee" className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
          {teamMembers.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
        </select>
        <Button type="submit" disabled={isBusy || !title.trim()}><Plus className="h-4 w-4" /> Add Task</Button>
      </form>

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="rounded-2xl border border-border-main bg-bg-card p-5">
              <div className="mb-3 flex items-center justify-between border-b border-border-main pb-2.5">
                <h2 className="text-sm font-semibold text-text-main">{col.label}</h2>
                <span className="rounded-full bg-bg-secondary px-2 py-0.5 text-xs font-medium text-text-muted">{list.length}</span>
              </div>
              {list.length > 0 ? (
                <ul className="space-y-2.5">
                  {list.map((task) => (
                    <li key={task.id} className="space-y-2 rounded-xl border border-border-main bg-bg-secondary p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-text-main">{task.title}</p>
                          {task.phase && <p className="mt-0.5 text-[10px] font-medium text-accent-primary">{task.phase}</p>}
                        </div>
                        <button type="button" onClick={() => void handleDelete(task.id)} aria-label={`Delete ${task.title}`} className="text-text-muted hover:text-danger-text"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-text-muted">
                        <span className="capitalize">{task.priority} · {task.assigneeName}</span>
                        <select value={task.status} onChange={(e) => void handleStatus(task.id, e.target.value as WorkspaceTaskItem["status"])} aria-label="Move column" className="rounded border border-border-main bg-input-bg px-1.5 py-0.5 text-xs text-text-main">
                          {COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                        </select>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-dashed border-border-main bg-bg-secondary/60 p-6 text-center text-xs text-text-muted">No tasks in {col.label}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
