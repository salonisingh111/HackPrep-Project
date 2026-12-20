"use client";

import Link from "next/link";
import type { TimelineAxis, TimelinePhaseRow } from "./timeline-utils";

interface TimelineTrackProps {
  projectId: string;
  axis: TimelineAxis;
  rows: TimelinePhaseRow[];
  hasDeadline: boolean;
}

export function TimelineTrack({ projectId, axis, rows, hasDeadline }: TimelineTrackProps) {
  const scaleLabel =
    axis.scale === "hours" ? "Hour axis (24–48h sprint)" : axis.scale === "days" ? "Day axis" : "Week axis";

  return (
    <section className="space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-text-main">Phase &amp; Milestone Timeline</h2>
          <p className="text-xs text-text-secondary">{scaleLabel} · Click any phase bar to view its tasks on the Board.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-0.5 bg-accent-primary" aria-hidden="true" /> Today</span>
          {hasDeadline && <span className="inline-flex items-center gap-1.5"><span className="h-3 w-0.5 bg-danger-text" aria-hidden="true" /> Deadline</span>}
          <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rotate-45 bg-accent-primary" aria-hidden="true" /> Milestone</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-main p-8 text-center text-xs text-text-secondary">
          No phases or milestones yet. Add a milestone below or assign phases to tasks to plot them here.
        </p>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-[190px_1fr] items-center border-b border-border-main pb-2 text-[11px] text-text-muted">
              <span className="sticky left-0 z-10 bg-bg-card pr-3 font-semibold text-text-secondary">Phase</span>
              <div className="relative h-5">
                {axis.ticks.map((tick, idx) => (
                  <span key={`${tick.label}-${idx}`} style={{ left: `${tick.percent}%` }} className="absolute -translate-x-1/2 whitespace-nowrap">
                    {tick.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative divide-y divide-border-main/60">
              {rows.map((row, idx) => (
                <div key={row.phaseName} style={{ animationDelay: `${Math.min(idx, 8) * 50}ms` }} className="hp-fade-up grid grid-cols-[190px_1fr] items-center py-3">
                  <div className="sticky left-0 z-10 bg-bg-card pr-3">
                    <p className="truncate text-xs font-semibold text-text-main" title={row.phaseName}>{row.phaseName}</p>
                    <p className="text-[11px] text-text-muted">{row.doneTasks}/{row.totalTasks} done</p>
                  </div>

                  <div className="relative h-9 rounded-lg bg-bg-secondary/50">
                    {axis.todayPercent !== null && (
                      <span aria-hidden="true" style={{ left: `${axis.todayPercent}%` }} className="hp-fade-up pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-accent-primary/80" />
                    )}
                    {axis.deadlinePercent !== null && (
                      <span aria-hidden="true" style={{ left: `${axis.deadlinePercent}%` }} className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-danger-text/80" />
                    )}

                    <Link
                      href={`/workspace/${encodeURIComponent(projectId)}/board?phase=${encodeURIComponent(row.phaseName)}`}
                      title={`${row.phaseName}: ${row.doneTasks}/${row.totalTasks} tasks done (${row.startLabel} – ${row.endLabel})`}
                      style={{ left: `${row.startPercent}%`, width: `${row.widthPercent}%` }}
                      className="hp-timeline-bar hp-bar-grow group absolute top-1.5 flex h-6 items-center overflow-hidden rounded-md border border-accent-primary/35 bg-accent-soft/70"
                    >
                      <span style={{ width: `${row.completedPct}%` }} className="h-full bg-accent-primary transition-[width] duration-300" />
                      <span className="relative z-10 px-2 text-[10px] font-bold text-text-main drop-shadow-xs">
                        {row.doneTasks}/{row.totalTasks}
                      </span>
                    </Link>

                    {row.milestonePercent !== null && row.milestone && (
                      <span
                        title={`Milestone: ${row.milestone.title} (${row.milestone.dueDate})`}
                        style={{ left: `${row.milestonePercent}%` }}
                        className="hp-diamond-move pointer-events-none absolute top-1/2 z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-bg-card bg-accent-primary shadow-xs"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
