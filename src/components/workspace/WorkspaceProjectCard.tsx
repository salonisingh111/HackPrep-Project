"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Calendar, Flag, Layers, Users } from "lucide-react";
import type { WorkspaceProjectSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

function formatDeadline(iso: string | null): string {
  if (!iso) return "No deadline set";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "No deadline set";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function WorkspaceProjectCard({ project }: { project: WorkspaceProjectSummary }) {
  const { counts, members, nextMilestone } = project;
  const pct = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;

  return (
    <article className="hp-report-enter flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-accent-primary/40">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-text-main">{project.name}</h2>
            <p className="mt-0.5 truncate text-xs text-text-secondary">
              {project.hackathonName || "General Hackathon Project"}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-accent-primary">
            {project.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
            {formatDeadline(project.submissionDeadline)}
          </span>
          {project.blueprintId && (
            <span className="inline-flex items-center gap-1 text-accent-primary">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Blueprint Rev {project.blueprintRevision ?? 1}
            </span>
          )}
        </div>

        <div className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary/65 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-text-main">{counts.done}/{counts.total} tasks completed</span>
            <span className="text-[11px] font-semibold text-text-secondary">{pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border-main">
            <div className="h-full rounded-full bg-accent-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex items-center justify-between pt-1 text-[11px] text-text-muted">
            <span>{counts.todo} todo · {counts.inProgress} active</span>
            {counts.blocked > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-warning-text">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" /> {counts.blocked} blocked
              </span>
            ) : (
              <span>0 blocked</span>
            )}
          </div>
        </div>

        <p className="flex items-center gap-1.5 truncate text-[11px] text-text-secondary">
          <Flag className="h-3.5 w-3.5 shrink-0 text-accent-primary" aria-hidden="true" />
          <span className="truncate">
            Next milestone: {nextMilestone ? `${nextMilestone.title}${nextMilestone.dueDate ? ` (${formatDeadline(nextMilestone.dueDate)})` : ""}` : "None scheduled"}
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-3">
        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          <Users className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
          <span>{project.teamId ? `${members.length} team` : "Solo"}</span>
        </div>
        <Button asChild size="sm">
          <Link href={`/workspace/${encodeURIComponent(project.id)}/overview`}>
            Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
