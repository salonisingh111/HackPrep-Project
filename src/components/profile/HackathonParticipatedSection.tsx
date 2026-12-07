import { Edit3, Trash2 } from "lucide-react";
import type { HackathonParticipation } from "@/lib/profile/types";

interface HackathonParticipatedSectionProps {
  items: HackathonParticipation[];
  onEdit: (item: HackathonParticipation) => void;
  onDelete: (id: string) => void;
}

export function HackathonParticipatedSection({
  items,
  onEdit,
  onDelete,
}: HackathonParticipatedSectionProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-base font-bold text-[#F4F5F2]">Participated Hackathons</h3>

      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-[#9BEBC7]/15 bg-[#0B1511]/85 p-4 transition-colors duration-150 hover:border-[#62E6AE]/40"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-[#F4F5F2]">{item.hackathonName}</h4>
                  <p className="text-xs text-[#A5B0AA]">
                    {item.organizer ? `${item.organizer} · ` : ""}
                    {item.year} · {item.mode}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${item.hackathonName}`}
                    onClick={() => onEdit(item)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#A5B0AA] hover:bg-[#101B16] hover:text-[#62E6AE]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.hackathonName}`}
                    onClick={() => onDelete(item.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#A5B0AA] hover:bg-[#101B16] hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#A5B0AA]">
                {item.domain && <span className="rounded-md border border-[#9BEBC7]/15 bg-[#101B16] px-2 py-0.5">{item.domain}</span>}
                {item.teamName && <span className="rounded-md border border-[#9BEBC7]/15 bg-[#101B16] px-2 py-0.5">Team: {item.teamName}</span>}
                {item.projectName && <span className="rounded-md border border-[#9BEBC7]/15 bg-[#101B16] px-2 py-0.5">Project: {item.projectName}</span>}
                <span className="rounded-md border border-[#62E6AE]/25 bg-[#101B16] px-2 py-0.5 text-[#9BEBC7]">
                  {item.achievement}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#9BEBC7]/15 bg-[#0B1511]/55 p-4 text-xs text-[#A5B0AA]">
          No confirmed hackathon participations added yet. Use + Add Hackathon to record events you joined.
        </p>
      )}
    </div>
  );
}
