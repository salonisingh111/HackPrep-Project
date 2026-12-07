import { Activity } from "lucide-react";
import type { DashboardActivity } from "@/lib/dashboard/types";

interface TeamActivityProps {
  activities: DashboardActivity[];
}

export function TeamActivity({ activities }: TeamActivityProps) {
  return (
    <section
      aria-labelledby="team-activity-heading"
      className="hp-fade-up hp-stagger-4 flex flex-col rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6"
    >
      <div className="mb-4">
        <h2 id="team-activity-heading" className="text-lg font-bold text-[#F4F5F2]">
          Recent Team Activity
        </h2>
        <p className="text-xs text-[#A5B0AA]">Recorded updates across your teams and projects.</p>
      </div>

      {activities.length > 0 ? (
        <ul className="space-y-3">
          {activities.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-[#9BEBC7]/12 bg-[#0B1511]/80 p-3.5"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#62E6AE]/30 bg-[#101B16] text-xs font-bold text-[#62E6AE]">
                {item.actorInitials}
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-sm text-[#F4F5F2]">{item.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5B0AA]">
                  {item.contextLabel && <span>{item.contextLabel}</span>}
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#9BEBC7]/15 bg-[#0B1511]/55 px-4 py-8 text-center">
          <Activity className="mb-2.5 h-6 w-6 text-[#62E6AE]/80" aria-hidden="true" />
          <p className="text-sm font-medium text-[#F4F5F2]">No recorded team activity yet</p>
          <p className="mt-1 text-xs text-[#A5B0AA]">
            Team updates will appear here when members join or update workspace milestones.
          </p>
        </div>
      )}
    </section>
  );
}
