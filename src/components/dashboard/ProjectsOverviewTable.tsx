"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import type { DashboardProject, ProjectStatus } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";
import { ProjectsTableToolbar, type ProjectStatusTab } from "./ProjectsTableToolbar";

function dotColor(status: ProjectStatus): string {
  if (status === "Planning") return "var(--stage-1)";
  if (status === "Team Formation") return "var(--stage-2)";
  if (status === "Development") return "var(--stage-3)";
  if (status === "Submission Ready") return "var(--stage-4)";
  return "var(--success)";
}

function getMonogram(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return title.slice(0, 2).toUpperCase() || "PR";
}

interface ProjectsOverviewTableProps {
  projects: DashboardProject[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function ProjectsOverviewTable({
  projects,
  searchQuery,
  onSearchChange,
}: ProjectsOverviewTableProps) {
  const [activeTab, setActiveTab] = React.useState<ProjectStatusTab>("all");
  const visibleProjects =
    activeTab === "all" ? projects : projects.filter((p) => p.status === activeTab);

  return (
    <section
      aria-labelledby="projects-overview-heading"
      className="hp-fade-up hp-stagger-3 space-y-4"
    >
      <ProjectsTableToolbar
        activeTab={activeTab}
        searchQuery={searchQuery}
        onSelectTab={setActiveTab}
        onSearchChange={onSearchChange}
      />

      <h2 id="projects-overview-heading" className="sr-only">
        My Active Projects
      </h2>

      {visibleProjects.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-border-main bg-bg-card shadow-[var(--shadow-card)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-divider text-[11px] font-medium text-text-secondary">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Task Scope</th>
                <th className="px-4 py-3 font-medium">Team</th>
                <th className="px-4 py-3 font-medium">Deadline</th>
                <th className="px-4 py-3 text-right font-medium">Workspace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {visibleProjects.map((project) => (
                <tr key={project.id} className="transition-colors duration-150 hover:bg-bg-secondary/70">
                  <td className="px-4 py-3.5">
                    <Link
                      href={project.workspaceHref}
                      className="inline-flex items-center gap-2.5 font-medium text-text-main hover:underline"
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-main bg-bg-secondary text-[10px] font-semibold text-text-secondary">
                        {getMonogram(project.title)}
                      </span>
                      <span>{project.title}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-main bg-bg-card px-2.5 py-0.5 text-[11px] font-medium text-text-main">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: dotColor(project.status) }}
                        aria-hidden="true"
                      />
                      {project.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-text-secondary">
                    {project.totalTasks > 0
                      ? `${project.completedTasks}/${project.totalTasks} done`
                      : "No tasks yet"}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-text-secondary">{project.memberCount}</td>
                  <td className="px-4 py-3.5 tabular-nums text-text-secondary">
                    {project.nextDeadline ? new Date(project.nextDeadline).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={project.workspaceHref}
                      className="inline-flex min-h-[36px] items-center gap-1 font-medium text-accent-secondary hover:underline"
                    >
                      Open <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-border-main bg-bg-card p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-text-secondary">
              <FolderKanban className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-text-main">
                {projects.length === 0 ? "No active projects yet" : "No projects match this filter"}
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                {projects.length === 0
                  ? "Start in Idea Discovery to plan a hackathon project and create your workspace."
                  : "Switch status tabs or clear your search query."}
              </p>
            </div>
          </div>

          <Button asChild size="sm" variant="secondary">
            <Link href="/project-builder/idea-generator">Open Idea Discovery</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
