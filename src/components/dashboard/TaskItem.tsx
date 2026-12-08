"use client";

import Link from "next/link";
import type { DashboardTask, TaskPriority, TaskStatus } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: DashboardTask;
  isUpdating: boolean;
  onStatusChange: (taskId: string, nextStatus: TaskStatus) => void;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: "border-danger-border bg-danger-bg text-danger-text",
  medium: "border-warning-border bg-warning-bg text-warning-text",
  low: "border-border-main bg-bg-secondary text-text-secondary",
};

export function TaskItem({ task, isUpdating, onStatusChange }: TaskItemProps) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-border-main bg-bg-secondary p-4 transition-colors duration-150 hover:border-accent-primary/40 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-1">
        <Link
          href={task.workspaceHref}
          className="block truncate text-sm font-semibold text-text-main transition-colors duration-150 hover:text-accent-primary"
        >
          {task.title}
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
          <span>{task.projectName}</span>
          <span aria-hidden="true">·</span>
          <span
            className={cn(
              "rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize",
              PRIORITY_STYLES[task.priority]
            )}
          >
            {task.priority}
          </span>
          {task.dueAt && (
            <>
              <span aria-hidden="true">·</span>
              <span>Due {new Date(task.dueAt).toLocaleDateString()}</span>
            </>
          )}
        </div>
      </div>

      <select
        aria-label={`Status for ${task.title}`}
        value={task.status}
        disabled={!task.canUpdate || isUpdating}
        onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
        className="h-11 shrink-0 rounded-lg border border-border-main bg-input-bg px-3 text-xs font-medium text-text-main transition-colors duration-150 hover:border-accent-primary/50 focus:border-accent-primary focus:outline-none disabled:opacity-50"
      >
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>
    </div>
  );
}
