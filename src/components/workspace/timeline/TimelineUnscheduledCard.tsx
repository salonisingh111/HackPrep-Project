"use client";

import type { WorkspaceTask } from "@/lib/workspace/types";
import { Input } from "@/components/ui/input";

interface TimelineUnscheduledCardProps {
  tasks: WorkspaceTask[];
  canEdit: boolean;
  onSetDueDate: (taskId: string, dueDate: string) => Promise<boolean>;
}

export function TimelineUnscheduledCard({ tasks, canEdit, onSetDueDate }: TimelineUnscheduledCardProps) {
  const unscheduled = tasks.filter((t) => !t.dueDate && t.status !== "done");

  return (
    <section className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-text-main">Unscheduled Tasks ({unscheduled.length})</h2>
        <span className="text-[11px] text-text-muted">Set a date to place on timeline</span>
      </div>

      {unscheduled.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-main p-6 text-center text-xs text-text-secondary">
          All open tasks have scheduled due dates.
        </p>
      ) : (
        <ul className="space-y-2 text-xs">
          {unscheduled.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-main bg-bg-secondary/50 px-3.5 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-text-main">{t.title}</p>
                <p className="text-[11px] text-text-muted">{t.phase || "No phase"} · {t.priority}</p>
              </div>
              {canEdit && (
                <div className="flex items-center gap-1.5">
                  <label htmlFor={`sched-${t.id}`} className="sr-only">Set date for {t.title}</label>
                  <Input
                    id={`sched-${t.id}`}
                    type="date"
                    className="h-9 w-auto text-xs"
                    onChange={(e) => {
                      if (e.target.value) void onSetDueDate(t.id, e.target.value);
                    }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
