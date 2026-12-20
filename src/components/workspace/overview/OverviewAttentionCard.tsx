"use client";

import Link from "next/link";
import { AlertCircle, AlertOctagon, ArrowRight, GitCompareArrows } from "lucide-react";
import type { BlueprintSyncDiff, WorkspaceMember } from "@/lib/workspace/types";
import type { OverviewMetrics } from "./overview-utils";

interface OverviewAttentionCardProps {
  projectId: string;
  metrics: OverviewMetrics;
  members: WorkspaceMember[];
  blueprintDiff: BlueprintSyncDiff | null;
  onOpenSync: () => void;
}

export function OverviewAttentionCard({
  projectId, metrics, members, blueprintDiff, onOpenSync,
}: OverviewAttentionCardProps) {
  const boardUrl = `/workspace/${encodeURIComponent(projectId)}/board`;
  const assigneeName = (uid: string | null) =>
    uid ? (members.find((m) => m.userId === uid)?.fullName ?? "Teammate") : "Unassigned";

  const attentionLinks = [
    { label: "Overdue tasks", count: metrics.overdueTasks.length, href: `${boardUrl}?overdue=1`, show: metrics.overdueTasks.length > 0 },
    { label: "Unassigned tasks", count: metrics.unassignedTasks.length, href: `${boardUrl}?assignee=unassigned`, show: metrics.unassignedTasks.length > 0 },
    { label: "Tasks without estimates", count: metrics.missingEstimateTasks.length, href: `${boardUrl}?missing_est=1`, show: metrics.missingEstimateTasks.length > 0 },
  ].filter((x) => x.show);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="hp-overview-card hp-fade-up hp-stagger-2 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
            <AlertOctagon className="h-4 w-4 text-danger-text" aria-hidden="true" /> Blockers ({metrics.blocked})
          </h2>
          <Link href={`${boardUrl}?blocked=1`} className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary hover:underline">
            Review blockers <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {metrics.blockedTasks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border-main p-5 text-center text-xs text-text-secondary">
            No blocked tasks right now.
          </p>
        ) : (
          <ul className="space-y-2 text-xs">
            {metrics.blockedTasks.slice(0, 5).map((t) => (
              <li key={t.id} className="hp-fade-up rounded-xl border border-danger-border bg-danger-bg/50 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`${boardUrl}?task=${encodeURIComponent(t.id)}`} className="font-semibold text-text-main hover:underline">
                    {t.title}
                  </Link>
                  <span className="shrink-0 text-[11px] text-text-secondary">{assigneeName(t.assigneeId)}</span>
                </div>
                {t.blockedReason && <p className="mt-1 text-[11px] text-danger-text">{t.blockedReason}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="hp-overview-card hp-fade-up hp-stagger-3 space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
        <h2 className="flex items-center gap-1.5 text-base font-bold text-text-main">
          <AlertCircle className="h-4 w-4 text-warning-text" aria-hidden="true" /> Needs Attention
        </h2>

        {attentionLinks.length === 0 && !blueprintDiff ? (
          <p className="rounded-xl border border-dashed border-border-main p-5 text-center text-xs text-text-secondary">
            All open tasks have assignees, estimates, and current due dates.
          </p>
        ) : (
          <ul className="space-y-2 text-xs">
            {attentionLinks.map((row) => (
              <li key={row.label} className="hp-fade-up">
                <Link href={row.href} className="flex min-h-[42px] items-center justify-between rounded-xl border border-border-main bg-bg-secondary/60 px-3.5 py-2 hover:border-accent-primary/45">
                  <span className="font-medium text-text-main">{row.label}</span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-accent-primary">
                    {row.count} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
            {blueprintDiff && (
              <li className="hp-fade-up flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-warning-text">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <GitCompareArrows className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Blueprint changed (Rev {blueprintDiff.latestRevision})
                </span>
                <button type="button" onClick={onOpenSync} className="font-bold underline">View changes</button>
              </li>
            )}
          </ul>
        )}
      </section>
    </div>
  );
}
