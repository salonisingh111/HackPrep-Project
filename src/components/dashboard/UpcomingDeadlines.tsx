import { AlertTriangle, CalendarClock } from "lucide-react";
import type { DashboardDeadline } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

interface UpcomingDeadlinesProps {
  deadlines: DashboardDeadline[];
}

function formatRemainingTime(dueAt: string): string {
  const diffHours = Math.round((new Date(dueAt).getTime() - Date.now()) / (1000 * 60 * 60));
  if (diffHours < 0) return `${Math.abs(diffHours)}h overdue`;
  if (diffHours < 24) return `${diffHours}h remaining`;
  return `${Math.ceil(diffHours / 24)}d remaining`;
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  return (
    <section
      aria-labelledby="upcoming-deadlines-heading"
      className="hp-fade-up hp-stagger-3 flex flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-4">
        <h2 id="upcoming-deadlines-heading" className="text-lg font-bold text-text-main">
          Upcoming Deadlines
        </h2>
        <p className="text-xs text-text-secondary">Sorted by nearest task or milestone due date.</p>
      </div>

      {deadlines.length > 0 ? (
        <ol className="space-y-3 border-l border-border-main pl-4">
          {deadlines.map((item) => {
            const isOverdue = item.urgency === "overdue";
            return (
              <li
                key={item.id}
                className={cn(
                  "rounded-xl border p-3.5",
                  isOverdue
                    ? "border-danger-border bg-danger-bg"
                    : "border-border-main bg-bg-secondary"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-text-main">{item.title}</p>
                  {isOverdue && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-danger-bg px-2 py-0.5 text-[11px] font-semibold text-danger-text">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Overdue
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-text-secondary">{item.contextLabel}</p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="text-text-muted">{new Date(item.dueAt).toLocaleDateString()}</span>
                  <span className={isOverdue ? "font-semibold text-danger-text" : "text-accent-primary"}>
                    {formatRemainingTime(item.dueAt)}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-main bg-bg-secondary/60 px-4 py-8 text-center">
          <CalendarClock className="mb-2.5 h-6 w-6 text-accent-primary/80" aria-hidden="true" />
          <p className="text-sm font-medium text-text-main">No upcoming deadlines</p>
          <p className="mt-1 text-xs text-text-muted">
            Deadlines from your tasks, milestones, and linked hackathons appear here.
          </p>
        </div>
      )}
    </section>
  );
}
