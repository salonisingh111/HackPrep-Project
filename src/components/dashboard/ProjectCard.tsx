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
    <article className="flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/90 p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#62E6AE]/45">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-[#F4F5F2]">{project.title}</h3>
          <span className="shrink-0 rounded-full border border-[#62E6AE]/30 bg-[#0B1511] px-2.5 py-1 text-[11px] font-semibold text-[#9BEBC7]">
            {project.status}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#A5B0AA]">
          {project.description || "No description provided yet."}
        </p>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A5B0AA]">Task Progress</span>
            <span className="font-semibold text-[#F4F5F2]">
              {hasTasks
                ? `${progressPct}% (${project.completedTasks}/${project.totalTasks})`
                : "No tasks yet"}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#050B09]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#62E6AE] to-[#9BEBC7] transition-all duration-300"
              style={{ width: hasTasks ? `${progressPct}%` : "0%" }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#9BEBC7]/10 pt-4">
        <div className="flex items-center gap-3 text-xs text-[#A5B0AA]">
          <div className="flex items-center gap-1.5">
            {project.members.slice(0, 3).map((member) => (
              <span
                key={member.id}
                title={member.name}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#62E6AE]/30 bg-[#0B1511] text-[10px] font-bold text-[#9BEBC7]"
              >
                {member.initials}
              </span>
            ))}
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#62E6AE]" aria-hidden="true" />
              {project.memberCount}
            </span>
          </div>

          {project.nextDeadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#9BEBC7]" aria-hidden="true" />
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
