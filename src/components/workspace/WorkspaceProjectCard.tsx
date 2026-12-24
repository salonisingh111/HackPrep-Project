"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Calendar, Clock, Flag, Layers } from "lucide-react";
import type { WorkspaceProjectSummary } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

function formatDeadline(iso: string | null): string {
  if (!iso) return "No deadline set";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "No deadline set" : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatCountdown(iso: string | null): string {
  if (!iso) return "No countdown";
  const ms = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(ms)) return "No countdown";
  if (ms <= 0) return "Deadline passed";
  const mins = Math.floor(ms / 60_000);
  const days = Math.floor(mins / 1440);
  const hrs = Math.floor((mins % 1440) / 60);
  return days > 0 ? `${days}d ${hrs}h left` : `${Math.max(1, hrs)}h left`;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function WorkspaceProjectCard({ project, index = 0 }: { project: WorkspaceProjectSummary; index?: number }) {
  const { counts, members, nextMilestone } = project;
  const segments = Math.max(4, Math.min(10, counts.total || 4));
  const filledSegments = counts.total > 0 ? Math.round((counts.done / counts.total) * segments) : 0;

  return (
    <article style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }} className="hp-hub-enter hp-hover-card flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-text-main">{project.name}</h2>
            <p className="mt-0.5 truncate text-xs text-text-secondary">{project.hackathonName || "General Hackathon Project"}</p>
          </div>
          <span className="shrink-0 rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-accent-primary">
            {project.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />{formatDeadline(project.submissionDeadline)}</span>
          <span className="inline-flex items-center gap-1 font-medium text-text-main"><Clock className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />{formatCountdown(project.submissionDeadline)}</span>
          {project.blueprintId && (
            <span className="inline-flex items-center gap-1 text-accent-primary"><Layers className="h-3.5 w-3.5" aria-hidden="true" />Rev {project.blueprintRevision ?? 1}</span>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-border-main bg-bg-secondary/65 p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-text-main">{counts.done} of {counts.total} tasks done</span>
            {counts.missingEstimateCount > 0 && (
              <span className="rounded-full border border-border-main bg-bg-card px-2 py-0.5 text-[10px] font-medium text-text-muted">Not enough data</span>
            )}
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }} aria-label={`${counts.done} of ${counts.total} tasks completed`}>
            {Array.from({ length: segments }).map((_, i) => (
              <span key={i} className={`h-2 rounded-full ${i < filledSegments ? "bg-accent-primary" : "bg-border-main"}`} />
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>{counts.todo} todo · {counts.inProgress} active</span>
            {counts.blocked > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-warning-text"><AlertTriangle className="h-3 w-3" aria-hidden="true" />{counts.blocked} blocked</span>
            ) : <span>0 blocked</span>}
          </div>
        </div>

        <p className="flex items-center gap-1.5 truncate text-[11px] text-text-secondary">
          <Flag className="h-3.5 w-3.5 shrink-0 text-accent-primary" aria-hidden="true" />
          <span className="truncate">Next milestone: {nextMilestone ? `${nextMilestone.title}${nextMilestone.dueDate ? ` (${formatDeadline(nextMilestone.dueDate)})` : ""}` : "None scheduled"}</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border-main pt-3">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {members.slice(0, 4).map((m) => (
              <span key={m.userId} title={m.fullName} className="inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-bg-card bg-accent-soft text-[10px] font-bold text-accent-primary">
                {m.avatarUrl ? <img src={m.avatarUrl} alt={m.fullName} className="h-full w-full rounded-full object-cover" /> : initials(m.fullName)}
              </span>
            ))}
          </div>
          <span className="text-[11px] text-text-secondary">{project.teamId ? `${members.length} team` : "Solo"}</span>
        </div>
        <Button asChild size="sm" className="active:scale-[0.97]">
          <Link href={`/workspace/${encodeURIComponent(project.id)}/overview`}>
            Open workspace <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
