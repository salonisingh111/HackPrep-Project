"use client";

import Link from "next/link";
import { AlertOctagon, Calendar, CheckSquare, Layers, MessageSquare } from "lucide-react";
import type {
  WorkspaceMember,
  WorkspaceTask,
  WorkspaceTaskComment,
  WorkspaceTaskStatus,
  WorkspaceTaskSubtask,
} from "@/lib/workspace/types";
import { cn } from "@/lib/utils";
import { BOARD_COLUMNS, isTaskOverdue, sortTasksByDueDate } from "./board-utils";

interface BoardListViewProps {
  tasks: WorkspaceTask[];
  members: WorkspaceMember[];
  subtasks: WorkspaceTaskSubtask[];
  comments: WorkspaceTaskComment[];
  blueprintId: string | null;
  canEdit: boolean;
  onOpenTask: (taskId: string, triggerEl: HTMLElement) => void;
  onStatusChange: (task: WorkspaceTask, status: WorkspaceTaskStatus) => void;
}

export function BoardListView({
  tasks, members, subtasks, comments, blueprintId, canEdit, onOpenTask, onStatusChange,
}: BoardListViewProps) {
  return (
    <div className="space-y-5">
      {BOARD_COLUMNS.map((col) => {
        const groupTasks = sortTasksByDueDate(tasks.filter((t) => t.status === col.status));
        return (
          <section key={col.status} className="overflow-hidden rounded-2xl border border-border-main bg-bg-card shadow-[var(--shadow-card)]">
            <header className="flex items-center justify-between border-b border-border-main bg-bg-secondary/60 px-5 py-3">
              <h2 className="text-sm font-bold text-text-main">{col.label}</h2>
              <span className="rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-xs font-semibold text-text-secondary">
                {groupTasks.length}
              </span>
            </header>

            {groupTasks.length === 0 ? (
              <p className="p-6 text-center text-xs text-text-muted">No tasks in {col.label}</p>
            ) : (
              <ul className="divide-y divide-border-main text-xs">
                {groupTasks.map((t) => {
                  const overdue = isTaskOverdue(t);
                  const assignee = t.assigneeId ? members.find((m) => m.userId === t.assigneeId) : null;
                  const subs = subtasks.filter((s) => s.taskId === t.id);
                  const commCount = comments.filter((c) => c.taskId === t.id).length;
                  return (
                    <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-bg-secondary/35">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button type="button" onClick={(e) => onOpenTask(t.id, e.currentTarget)} className="text-left text-sm font-semibold text-text-main hover:text-accent-primary">
                            {t.title}
                          </button>
                          {t.isBlocked && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-danger-border bg-danger-bg px-2 py-0.5 text-[10px] font-bold text-danger-text">
                              <AlertOctagon className="h-3 w-3" aria-hidden="true" /> Blocked
                            </span>
                          )}
                          {t.source === "blueprint" && blueprintId && (
                            <Link href={`/project-builder/blueprint/${encodeURIComponent(blueprintId)}#section-roadmap`} className="inline-flex items-center gap-1 rounded-full border border-accent-primary/35 bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-primary hover:underline">
                              <Layers className="h-3 w-3" aria-hidden="true" /> From Blueprint
                            </Link>
                          )}
                        </div>
                        {t.isBlocked && t.blockedReason && <p className="text-[11px] text-danger-text">{t.blockedReason}</p>}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
                        <span className="rounded-full border border-border-main bg-bg-secondary px-2 py-0.5 capitalize">{t.priority}</span>
                        <span>{assignee ? assignee.fullName : "Unassigned"}</span>
                        {t.dueDate && (
                          <span className={cn("inline-flex items-center gap-1", overdue && "font-semibold text-danger-text")}>
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {t.dueDate}{overdue ? " · Overdue" : ""}
                          </span>
                        )}
                        {subs.length > 0 && (
                          <span className="inline-flex items-center gap-1"><CheckSquare className="h-3 w-3" aria-hidden="true" />{subs.filter((s) => s.done).length}/{subs.length}</span>
                        )}
                        {commCount > 0 && (
                          <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" aria-hidden="true" />{commCount}</span>
                        )}
                        {canEdit && (
                          <select aria-label={`Status for ${t.title}`} value={t.status} onChange={(e) => onStatusChange(t, e.target.value as WorkspaceTaskStatus)} className="min-h-[36px] rounded-lg border border-border-main bg-input-bg px-2 text-xs text-text-main">
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="done">Completed</option>
                          </select>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
