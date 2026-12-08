import { Activity } from "lucide-react";
import type { DashboardActivity } from "@/lib/dashboard/types";

interface TeamActivityProps {
  activities: DashboardActivity[];
}

export function TeamActivity({ activities }: TeamActivityProps) {
  return (
    <section
      aria-labelledby="team-activity-heading"
      className="hp-fade-up hp-stagger-4 flex flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-4">
        <h2 id="team-activity-heading" className="text-lg font-bold text-text-main">
          Recent Team Activity
        </h2>
        <p className="text-xs text-text-secondary">Recorded updates across your teams and projects.</p>
      </div>

      {activities.length > 0 ? (
        <ul className="space-y-3">
          {activities.map((item) => (
            <li key={item.id} className="flex items-start gap-3 rounded-xl border border-border-main bg-bg-secondary p-3.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent-primary/30 bg-bg-card text-xs font-bold text-accent-primary">
                {item.actorInitials}
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-sm text-text-main">{item.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  {item.contextLabel && <span>{item.contextLabel}</span>}
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-main bg-bg-secondary/60 px-4 py-8 text-center">
          <Activity className="mb-2.5 h-6 w-6 text-accent-primary/80" aria-hidden="true" />
          <p className="text-sm font-medium text-text-main">No recorded team activity yet</p>
          <p className="mt-1 text-xs text-text-muted">
            Team updates will appear here when members join or update workspace milestones.
          </p>
        </div>
      )}
    </section>
  );
}
