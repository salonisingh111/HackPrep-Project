"use client";

import * as React from "react";
import { CheckSquare } from "lucide-react";
import type { DashboardTask, TaskStatus } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";
import { TaskItem } from "./TaskItem";

interface MyTasksProps {
  tasks: DashboardTask[];
  updatingTaskId: string | null;
  errorMessage: string | null;
  onStatusChange: (taskId: string, nextStatus: TaskStatus) => void;
}

type TaskFilter = "all" | TaskStatus;

const FILTERS: readonly { id: TaskFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "completed", label: "Completed" },
];

export function MyTasks({ tasks, updatingTaskId, errorMessage, onStatusChange }: MyTasksProps) {
  const [filter, setFilter] = React.useState<TaskFilter>("all");
  const filteredTasks = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <section
      aria-labelledby="my-tasks-heading"
      className="hp-fade-up hp-stagger-3 flex flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 id="my-tasks-heading" className="text-lg font-bold text-text-main">My Tasks</h2>
          <p className="text-xs text-text-secondary">Tasks assigned directly to your account.</p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Task status filter">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={cn(
                "min-h-[38px] rounded-lg border px-3 text-xs font-medium transition-colors duration-150",
                filter === item.id
                  ? "border-accent-primary/45 bg-accent-soft text-accent-primary"
                  : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="mb-3 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">
          {errorMessage}
        </p>
      )}

      {filteredTasks.length > 0 ? (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => (
            <TaskItem key={task.id} task={task} isUpdating={updatingTaskId === task.id} onStatusChange={onStatusChange} />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-main bg-bg-secondary/60 px-4 py-8 text-center">
          <CheckSquare className="mb-2.5 h-6 w-6 text-accent-primary/80" aria-hidden="true" />
          <p className="text-sm font-medium text-text-main">
            {tasks.length === 0 ? "No assigned tasks yet" : "No tasks match this filter"}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Tasks assigned to you in Project Workspace will appear here.
          </p>
        </div>
      )}
    </section>
  );
}
