"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarClock, Flag } from "lucide-react";
import type { WorkspaceMilestone, WorkspaceProjectSummary, WorkspaceTask } from "@/lib/workspace/types";
import { getNextMilestoneWithCount } from "./overview-utils";

interface OverviewCountdownCardProps {
  project: WorkspaceProjectSummary;
  milestones: WorkspaceMilestone[];
  tasks: WorkspaceTask[];
  isOwner: boolean;
  onOpenSettings: () => void;
}

function getDaysHoursLeft(deadlineIso: string | null): { days: number; hours: number; label: string } | null {
  if (!deadlineIso) return null;
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(diff)) return null;
  if (diff <= 0) return { days: 0, hours: 0, label: "Submission deadline passed" };
  const totalHours = Math.floor(diff / 3_600_000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return { days, hours, label: `${days}d ${hours}h remaining` };
}

export function OverviewCountdownCard({
  project, milestones, tasks, isOwner, onOpenSettings,
}: OverviewCountdownCardProps) {
  const [remaining, setRemaining] = React.useState(() => getDaysHoursLeft(project.submissionDeadline));
  const nextMilestone = React.useMemo(() => getNextMilestoneWithCount(milestones, tasks), [milestones, tasks]);

  React.useEffect(() => {
    setRemaining(getDaysHoursLeft(project.submissionDeadline));
    if (!project.submissionDeadline) return;
    let id: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (id || document.hidden) return;
      id = setInterval(() => setRemaining(getDaysHoursLeft(project.submissionDeadline)), 30_000);
    };
    const stop = () => { if (id) { clearInterval(id); id = null; } };
    const onVis = () => { if (document.hidden) stop(); else { setRemaining(getDaysHoursLeft(project.submissionDeadline)); start(); } };
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
  }, [project.submissionDeadline]);

  return (
    <section className="hp-overview-card hp-fade-up hp-stagger-1 flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <CalendarClock className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Countdown
          </h2>
          {isOwner && (
            <button type="button" onClick={onOpenSettings} className="text-xs font-semibold text-accent-primary hover:underline">
              {project.submissionDeadline ? "Edit" : "Set deadline"}
            </button>
          )}
        </div>
        {remaining ? (
          <div>
            <p className="text-2xl font-bold text-text-main">{remaining.days}d {remaining.hours}h</p>
            <p className="text-xs text-text-secondary">
              {remaining.label} · {new Date(project.submissionDeadline!).toLocaleDateString()} ({project.timezone})
            </p>
          </div>
        ) : (
          <p className="text-xs text-text-secondary">No submission deadline configured yet.</p>
        )}
      </div>

      <div className="space-y-1.5 border-t border-border-main pt-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-semibold text-text-main">
            <Flag className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" /> Next milestone
          </span>
          <Link href={`/workspace/${encodeURIComponent(project.id)}/timeline`} className="font-semibold text-accent-primary hover:underline">
            Timeline
          </Link>
        </div>
        {nextMilestone ? (
          <div className="rounded-xl border border-border-main bg-bg-secondary/60 p-3">
            <p className="font-semibold text-text-main">{nextMilestone.milestone.title}</p>
            <p className="mt-0.5 text-[11px] text-text-muted">
              {nextMilestone.milestone.dueDate ?? "No due date"} · {nextMilestone.taskCount} tasks in phase
            </p>
          </div>
        ) : (
          <p className="text-text-muted">All milestones completed or none created yet.</p>
        )}
      </div>
    </section>
  );
}
