"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Layers, Users } from "lucide-react";
import type { WorkspaceProjectSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

function formatDeadline(iso: string | null): string {
  if (!iso) return "No deadline set";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "No deadline set";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function WorkspaceProjectCard({ project }: { project: WorkspaceProjectSummary }) {
  const { counts, members } = project;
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

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-border-main bg-bg-secondary/70 p-2.5 text-center text-xs">
          <div>
            <p className="font-bold text-text-main">{counts.todo}</p>
            <p className="text-[11px] text-text-muted">To do</p>
          </div>
          <div>
            <p className="font-bold text-text-main">{counts.inProgress}</p>
            <p className="text-[11px] text-text-muted">In progress</p>
          </div>
          <div>
            <p className="font-bold text-accent-primary">{counts.done}</p>
            <p className="text-[11px] text-text-muted">Done</p>
          </div>
        </div>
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
