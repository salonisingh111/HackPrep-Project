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
  high: "border-rose-400/35 bg-rose-950/35 text-rose-200",
  medium: "border-amber-300/30 bg-amber-950/30 text-amber-200",
  low: "border-[#9BEBC7]/20 bg-[#0B1511] text-[#A5B0AA]",
};

export function TaskItem({ task, isUpdating, onStatusChange }: TaskItemProps) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#9BEBC7]/12 bg-[#0B1511]/85 p-4 transition-colors duration-150 hover:border-[#62E6AE]/35 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-1">
        <Link
          href={task.workspaceHref}
          className="block truncate text-sm font-semibold text-[#F4F5F2] transition-colors duration-150 hover:text-[#62E6AE]"
        >
          {task.title}
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5B0AA]">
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
        className="h-11 shrink-0 rounded-lg border border-[#9BEBC7]/20 bg-[#101B16] px-3 text-xs font-medium text-[#F4F5F2] transition-colors duration-150 hover:border-[#62E6AE]/45 focus:border-[#62E6AE] focus:outline-none disabled:opacity-50"
      >
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>
    </div>
  );
}
