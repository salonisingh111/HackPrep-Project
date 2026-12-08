import { Edit3, Trash2 } from "lucide-react";
import type { HackathonParticipation } from "@/lib/profile/types";

interface HackathonParticipatedSectionProps {
  items: HackathonParticipation[];
  onEdit: (item: HackathonParticipation) => void;
  onDelete: (id: string) => void;
}

export function HackathonParticipatedSection({ items, onEdit, onDelete }: HackathonParticipatedSectionProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-base font-bold text-text-main">Participated Hackathons</h3>

      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="rounded-xl border border-border-main bg-bg-secondary p-4 transition-colors duration-150 hover:border-accent-primary/45">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-text-main">{item.hackathonName}</h4>
                  <p className="text-xs text-text-secondary">
                    {item.organizer ? `${item.organizer} · ` : ""}
                    {item.year} · {item.mode}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" aria-label={`Edit ${item.hackathonName}`} onClick={() => onEdit(item)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-accent-primary">
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" aria-label={`Remove ${item.hackathonName}`} onClick={() => onDelete(item.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-danger-text">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-text-secondary">
                {item.domain && <span className="rounded-md border border-border-main bg-bg-card px-2 py-0.5">{item.domain}</span>}
                {item.teamName && <span className="rounded-md border border-border-main bg-bg-card px-2 py-0.5">Team: {item.teamName}</span>}
                {item.projectName && <span className="rounded-md border border-border-main bg-bg-card px-2 py-0.5">Project: {item.projectName}</span>}
                <span className="rounded-md border border-accent-primary/30 bg-accent-soft px-2 py-0.5 text-accent-primary">{item.achievement}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border-main bg-bg-secondary/50 p-4 text-xs text-text-muted">
          No confirmed hackathon participations added yet. Use + Add Hackathon to record events you joined.
        </p>
      )}
    </div>
  );
}
