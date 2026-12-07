import Link from "next/link";
import { Edit3, ExternalLink, Trash2 } from "lucide-react";
import { getPreparationStep } from "@/lib/profile/stats";
import type { HackathonPreparation, PreparationStatus } from "@/lib/profile/types";
import { PREPARATION_STATUSES } from "./profile-constants";

interface HackathonPreparingSectionProps {
  items: HackathonPreparation[];
  onEdit: (item: HackathonPreparation) => void;
  onStatusChange: (item: HackathonPreparation, status: PreparationStatus) => void;
  onDelete: (id: string) => void;
}

export function HackathonPreparingSection({
  items,
  onEdit,
  onStatusChange,
  onDelete,
}: HackathonPreparingSectionProps) {
  return (
    <div className="space-y-3 border-t border-[#9BEBC7]/10 pt-5">
      <h3 className="text-base font-bold text-[#F4F5F2]">Currently Preparing For</h3>

      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => {
            const progress = getPreparationStep(item.preparationStatus);
            return (
              <article
                key={item.id}
                className="space-y-3 rounded-xl border border-[#9BEBC7]/15 bg-[#0B1511]/85 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-[#F4F5F2]">{item.hackathonName}</h4>
                    <p className="text-xs text-[#A5B0AA]">
                      {item.organizer ? `${item.organizer} · ` : ""}
                      {item.eventDate || "Date TBD"}
                      {item.domain ? ` · ${item.domain}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" aria-label={`Edit ${item.hackathonName}`} onClick={() => onEdit(item)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#A5B0AA] hover:bg-[#101B16] hover:text-[#62E6AE]">
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" aria-label={`Remove ${item.hackathonName}`} onClick={() => onDelete(item.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#A5B0AA] hover:bg-[#101B16] hover:text-rose-300">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A5B0AA]">Step {progress.step} of {progress.total}</span>
                    <select
                      aria-label={`Preparation stage for ${item.hackathonName}`}
                      value={item.preparationStatus}
                      onChange={(e) => onStatusChange(item, e.target.value as PreparationStatus)}
                      className="h-9 rounded-lg border border-[#9BEBC7]/20 bg-[#101B16] px-2 text-xs text-[#F4F5F2]"
                    >
                      {PREPARATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#050B09]">
                    <div className="h-full rounded-full bg-[#62E6AE] transition-all duration-300" style={{ width: `${progress.percent}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A5B0AA]">
                  <span>{item.teamStatus || "Team TBD"} · {item.projectIdeaStatus || "Idea TBD"}</span>
                  <div className="flex items-center gap-3">
                    {item.officialUrl && (
                      <a href={item.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#9BEBC7] hover:underline">
                        Event <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {item.workspaceProjectId && (
                      <Link href={`/project-workspace?projectId=${encodeURIComponent(item.workspaceProjectId)}`} className="font-semibold text-[#62E6AE] hover:underline">
                        Workspace
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#9BEBC7]/15 bg-[#0B1511]/55 p-4 text-xs text-[#A5B0AA]">
          No upcoming hackathons in preparation yet.
        </p>
      )}
    </div>
  );
}
