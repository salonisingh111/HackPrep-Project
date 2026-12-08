import { Edit3, ExternalLink, Trash2, Trophy } from "lucide-react";
import type { AchievementPosition, HackathonAchievement } from "@/lib/profile/types";
import { cn } from "@/lib/utils";

interface HackathonAchievementsSectionProps {
  items: HackathonAchievement[];
  onEdit: (item: HackathonAchievement) => void;
  onDelete: (id: string) => void;
}

const POSITION_STYLES: Partial<Record<AchievementPosition, string>> = {
  "1st Place": "border-warning-border bg-warning-bg text-warning-text",
  "2nd Place": "border-border-main bg-bg-elevated text-text-main",
  "3rd Place": "border-accent-primary/45 bg-accent-soft text-accent-primary",
};

export function HackathonAchievementsSection({ items, onEdit, onDelete }: HackathonAchievementsSectionProps) {
  return (
    <div className="space-y-3 border-t border-border-main pt-5">
      <h3 className="text-base font-bold text-text-main">Achievements & Winning Positions</h3>

      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="rounded-xl border border-border-main bg-bg-secondary p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-primary/45">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", POSITION_STYLES[item.position] ?? "border-border-main bg-bg-card text-accent-secondary")}>
                    <Trophy className="h-3 w-3" aria-hidden="true" />
                    {item.position}
                  </span>
                  <h4 className="text-sm font-semibold text-text-main">{item.hackathonName}</h4>
                  <p className="text-xs text-text-secondary">
                    {item.year}
                    {item.projectName ? ` · ${item.projectName}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button type="button" aria-label={`Edit achievement for ${item.hackathonName}`} onClick={() => onEdit(item)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-accent-primary">
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" aria-label={`Remove achievement for ${item.hackathonName}`} onClick={() => onDelete(item.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-danger-text">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {item.description && <p className="mt-2 text-xs leading-relaxed text-text-secondary">{item.description}</p>}

              {item.proofUrl && (
                <a href={item.proofUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent-primary hover:underline">
                  View Proof / Certificate <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border-main bg-bg-secondary/50 p-4 text-xs text-text-muted">
          No recorded hackathon awards yet.
        </p>
      )}
    </div>
  );
}
