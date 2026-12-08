import Link from "next/link";
import { ArrowRight, Calendar, Users } from "lucide-react";
import type { DashboardProject } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";

interface ProjectCardProps {
  project: DashboardProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const hasTasks = project.totalTasks > 0;
  const progressPct = hasTasks
    ? Math.round((project.completedTasks / project.totalTasks) * 100)
    : 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-primary/45">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-text-main">{project.title}</h3>
          <span className="shrink-0 rounded-full border border-accent-primary/30 bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent-primary">
            {project.status}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-text-secondary">
          {project.description || "No description provided yet."}
        </p>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-secondary">Task Progress</span>
            <span className="font-semibold text-text-main">
              {hasTasks ? `${progressPct}% (${project.completedTasks}/${project.totalTasks})` : "No tasks yet"}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary">
            <div
              className="h-full rounded-full bg-accent-primary transition-all duration-300"
              style={{ width: hasTasks ? `${progressPct}%` : "0%" }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-4">
        <div className="flex items-center gap-3 text-xs text-text-secondary">
          <div className="flex items-center gap-1.5">
            {project.members.slice(0, 3).map((member) => (
              <span key={member.id} title={member.name} className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-accent-primary/30 bg-bg-secondary text-[10px] font-bold text-accent-primary">
                {member.initials}
              </span>
            ))}
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              {project.memberCount}
            </span>
          </div>

          {project.nextDeadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-accent-secondary" aria-hidden="true" />
              {new Date(project.nextDeadline).toLocaleDateString()}
            </span>
          )}
        </div>

        <Button asChild size="sm" variant="secondary">
          <Link href={project.workspaceHref}>
            Open Workspace
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
