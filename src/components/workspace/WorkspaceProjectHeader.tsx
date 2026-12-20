"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock, GitCompareArrows, Settings2, Users } from "lucide-react";
import type { BlueprintSyncDiff, WorkspaceMember, WorkspaceProjectSummary, WorkspaceTab } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";

interface WorkspaceProjectHeaderProps {
  project: WorkspaceProjectSummary;
  projects: WorkspaceProjectSummary[];
  members: WorkspaceMember[];
  activeTab: WorkspaceTab;
  isOwner: boolean;
  blueprintDiff: BlueprintSyncDiff | null;
  onOpenSettings: () => void;
  onOpenSync: () => void;
}

function formatCountdown(deadlineIso: string | null): string {
  if (!deadlineIso) return "No deadline";
  const ms = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(ms)) return "No deadline";
  if (ms <= 0) return "Deadline passed";
  const mins = Math.floor(ms / 60000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const remMins = mins % 60;
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${remMins}m left`;
  return `${Math.max(1, remMins)}m left`;
}

export function WorkspaceProjectHeader({
  project, projects, members, activeTab, isOwner, blueprintDiff, onOpenSettings, onOpenSync,
}: WorkspaceProjectHeaderProps) {
  const router = useRouter();
  const [countdown, setCountdown] = React.useState(() => formatCountdown(project.submissionDeadline));

  React.useEffect(() => {
    setCountdown(formatCountdown(project.submissionDeadline));
    if (!project.submissionDeadline) return;
    let id: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (id || document.hidden) return;
      id = setInterval(() => setCountdown(formatCountdown(project.submissionDeadline)), 30_000);
    };
    const stop = () => {
      if (id) { clearInterval(id); id = null; }
    };
    const onVis = () => {
      if (document.hidden) stop();
      else { setCountdown(formatCountdown(project.submissionDeadline)); start(); }
    };
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
  }, [project.submissionDeadline]);

  return (
    <header className="hp-report-enter space-y-4 rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-text-main sm:text-2xl">{project.name}</h1>
            <span className="rounded-full border border-accent-primary/35 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-accent-primary">
              {project.status}
            </span>
            {blueprintDiff && (
              <button
                type="button"
                onClick={onOpenSync}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-warning-border bg-warning-bg px-2.5 text-[11px] font-semibold text-warning-text hover:opacity-90"
              >
                <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                Blueprint changed · Send changes
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
            <span>{project.hackathonName || "Hackathon Workspace"}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 font-medium text-text-main">
              <CalendarClock className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              {countdown}
              {project.submissionDeadline ? ` (${new Date(project.submissionDeadline).toLocaleDateString()} · ${project.timezone})` : ""}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Switch workspace project"
            value={project.id}
            onChange={(e) => router.push(`/workspace/${encodeURIComponent(e.target.value)}/${activeTab}`)}
            className="min-h-[44px] max-w-[220px] rounded-lg border border-border-main bg-input-bg px-3 text-xs font-medium text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {isOwner && (
            <Button type="button" variant="secondary" size="sm" onClick={onOpenSettings}>
              <Settings2 className="h-4 w-4" aria-hidden="true" /> Hackathon settings
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex -space-x-2">
            {members.slice(0, 6).map((m) => (
              <span
                key={m.userId}
                title={`${m.fullName} (${m.role})`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-bg-card bg-accent-soft text-[11px] font-bold text-accent-primary"
              >
                {m.fullName.slice(0, 2).toUpperCase()}
              </span>
            ))}
          </div>
          <span className="text-text-secondary">
            {project.teamId ? `${members.length} Team Hub members` : "Solo project"}
          </span>
        </div>

        <Link href="/team-hub" className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-accent-primary hover:underline">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          {project.teamId ? "Manage in Team Hub" : "Find teammates in Team Hub"}
        </Link>
      </div>
    </header>
  );
}
