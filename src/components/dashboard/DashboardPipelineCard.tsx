"use client";

import * as React from "react";
import type { DashboardProject } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

interface DashboardPipelineCardProps {
  projects: DashboardProject[];
  activeProjectsCount: number;
}

export function DashboardPipelineCard({
  projects,
  activeProjectsCount,
}: DashboardPipelineCardProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const totalTasks = projects.reduce((sum, p) => sum + p.totalTasks, 0);
  const completedTasks = projects.reduce((sum, p) => sum + p.completedTasks, 0);
  const slots = Array.from({ length: 12 }, (_, idx) => projects[idx] ?? null);
  const maxBarTasks = Math.max(4, ...projects.map((p) => p.totalTasks));

  return (
    <section
      aria-label="Workspace Progress"
      className="hp-fade-up hp-stagger-2 rounded-xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-text-main">Workspace Progress</p>
        <div className="flex items-center gap-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[var(--chart-bar-primary)]" aria-hidden="true" />
            Completed tasks
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[var(--chart-bar-secondary)]" aria-hidden="true" />
            Total scope
          </span>
        </div>
      </div>

      <div className="mt-4 grid items-end gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="space-y-1">
          <div className="flex items-baseline gap-0.5 tabular-nums">
            <span className="text-3xl font-semibold tracking-tight text-text-main sm:text-4xl">
              {completedTasks}
            </span>
            <span className="text-2xl font-medium text-text-muted sm:text-3xl">
              /{totalTasks}
            </span>
          </div>
          <p className="text-xs">
            <span className="font-medium text-success-text">{activeProjectsCount} active </span>
            <span className="text-text-muted">
              {activeProjectsCount === 1 ? "project" : "projects"} tracked
            </span>
          </p>
        </div>

        <div className="relative">
          <div className="grid h-28 grid-cols-12 items-end gap-2 border-b border-divider pb-2">
            {slots.map((project, idx) => {
              if (!project) {
                const placeholderHeight = 20 + ((idx * 13) % 45);
                return (
                  <div key={`empty-${idx}`} className="flex h-full items-end justify-center">
                    <span
                      className="w-2.5 rounded-t-xs bg-[var(--chart-bar-muted)]"
                      style={{ height: `${placeholderHeight}%` }}
                      aria-hidden="true"
                    />
                  </div>
                );
              }

              const totalHeight = Math.max(18, Math.round((project.totalTasks / maxBarTasks) * 100));
              const doneHeight = project.totalTasks > 0
                ? Math.round((project.completedTasks / project.totalTasks) * totalHeight)
                : 0;
              const isHovered = hoveredIdx === idx;

              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`${project.title}: ${project.completedTasks} of ${project.totalTasks} tasks completed`}
                  className={cn(
                    "relative flex h-full items-end justify-center rounded-t-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                    isHovered && "bg-bg-elevated/60"
                  )}
                >
                  <span
                    className="hp-bar-rise relative flex w-3 items-end overflow-hidden rounded-t-xs bg-[var(--chart-bar-secondary)]"
                    style={{ height: `${totalHeight}%`, animationDelay: `${idx * 45}ms` }}
                  >
                    <span
                      className="w-full bg-[var(--chart-bar-primary)] transition-[height] duration-300"
                      style={{ height: `${doneHeight}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] text-text-muted">
            <span>{projects[0]?.title ?? "No projects yet"}</span>
            <span>{projects.length > 1 ? `${projects.length} tracked` : "Live Supabase counts"}</span>
          </div>

          {hoveredIdx !== null && slots[hoveredIdx] && (
            <div className="pointer-events-none absolute -top-2 left-1/2 z-20 w-56 -translate-x-1/2 rounded-xl border border-border-main bg-bg-card p-3 text-xs shadow-md">
              <p className="truncate font-semibold text-text-main">{slots[hoveredIdx].title}</p>
              <div className="mt-1.5 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Completed</span>
                  <span className="font-semibold tabular-nums text-text-main">
                    {slots[hoveredIdx].completedTasks}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Total tasks</span>
                  <span className="font-semibold tabular-nums text-text-main">
                    {slots[hoveredIdx].totalTasks}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
