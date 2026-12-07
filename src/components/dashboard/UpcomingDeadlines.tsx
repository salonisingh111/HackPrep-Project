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
  const days = Math.ceil(diffHours / 24);
  return `${days}d remaining`;
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  return (
    <section
      aria-labelledby="upcoming-deadlines-heading"
      className="hp-fade-up hp-stagger-3 flex flex-col rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6"
    >
      <div className="mb-4">
        <h2 id="upcoming-deadlines-heading" className="text-lg font-bold text-[#F4F5F2]">
          Upcoming Deadlines
        </h2>
        <p className="text-xs text-[#A5B0AA]">Sorted by nearest task or milestone due date.</p>
      </div>

      {deadlines.length > 0 ? (
        <ol className="space-y-3 border-l border-[#9BEBC7]/20 pl-4">
          {deadlines.map((item) => {
            const isOverdue = item.urgency === "overdue";
            return (
              <li
                key={item.id}
                className={cn(
                  "rounded-xl border p-3.5",
                  isOverdue
                    ? "border-rose-400/35 bg-rose-950/20"
                    : "border-[#9BEBC7]/12 bg-[#0B1511]/85"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#F4F5F2]">{item.title}</p>
                  {isOverdue && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-rose-950/60 px-2 py-0.5 text-[11px] font-semibold text-rose-200">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Overdue
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#A5B0AA]">{item.contextLabel}</p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="text-[#A5B0AA]">
                    {new Date(item.dueAt).toLocaleDateString()}
                  </span>
                  <span className={isOverdue ? "font-semibold text-rose-200" : "text-[#9BEBC7]"}>
                    {formatRemainingTime(item.dueAt)}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#9BEBC7]/15 bg-[#0B1511]/55 px-4 py-8 text-center">
          <CalendarClock className="mb-2.5 h-6 w-6 text-[#62E6AE]/80" aria-hidden="true" />
          <p className="text-sm font-medium text-[#F4F5F2]">No upcoming deadlines</p>
          <p className="mt-1 text-xs text-[#A5B0AA]">
            Deadlines from your tasks, milestones, and linked hackathons appear here.
          </p>
        </div>
      )}
    </section>
  );
}
