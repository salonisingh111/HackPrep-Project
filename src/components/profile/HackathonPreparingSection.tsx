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

export function HackathonPreparingSection({ items, onEdit, onStatusChange, onDelete }: HackathonPreparingSectionProps) {
  return (
    <div className="space-y-3 border-t border-border-main pt-5">
      <h3 className="text-base font-bold text-text-main">Currently Preparing For</h3>

      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => {
            const progress = getPreparationStep(item.preparationStatus);
            return (
              <article key={item.id} className="space-y-3 rounded-xl border border-border-main bg-bg-secondary p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-text-main">{item.hackathonName}</h4>
                    <p className="text-xs text-text-secondary">
                      {item.organizer ? `${item.organizer} · ` : ""}
                      {item.eventDate || "Date TBD"}
                      {item.domain ? ` · ${item.domain}` : ""}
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

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Step {progress.step} of {progress.total}</span>
                    <select aria-label={`Preparation stage for ${item.hackathonName}`} value={item.preparationStatus} onChange={(e) => onStatusChange(item, e.target.value as PreparationStatus)} className="h-9 rounded-lg border border-border-main bg-input-bg px-2 text-xs text-text-main">
                      {PREPARATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-main">
                    <div className="h-full rounded-full bg-accent-primary transition-all duration-300" style={{ width: `${progress.percent}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                  <span>{item.teamStatus || "Team TBD"} · {item.projectIdeaStatus || "Idea TBD"}</span>
                  <div className="flex items-center gap-3">
                    {item.officialUrl && (
                      <a href={item.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-accent-secondary hover:underline">
                        Event <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {item.workspaceProjectId && (
                      <Link href={`/project-workspace?projectId=${encodeURIComponent(item.workspaceProjectId)}`} className="font-semibold text-accent-primary hover:underline">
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
        <p className="rounded-xl border border-dashed border-border-main bg-bg-secondary/50 p-4 text-xs text-text-muted">
          No upcoming hackathons in preparation yet.
        </p>
      )}
    </div>
  );
}
