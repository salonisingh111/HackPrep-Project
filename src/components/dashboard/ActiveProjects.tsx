import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import type { DashboardProject } from "@/lib/dashboard/types";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "./ProjectCard";

interface ActiveProjectsProps {
  projects: DashboardProject[];
}

export function ActiveProjects({ projects }: ActiveProjectsProps) {
  return (
    <section aria-labelledby="active-projects-heading" className="hp-fade-up hp-stagger-2 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="active-projects-heading" className="text-xl font-bold text-text-main">
            My Active Projects
          </h2>
          <p className="text-xs text-text-secondary">
            Active hackathon builds and progress derived directly from workspace tasks.
          </p>
        </div>

        <Link
          href="/project-workspace"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent-primary transition-colors duration-150 hover:text-accent-secondary"
        >
          View All Projects
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {projects.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-border-main bg-bg-card p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-primary/25 bg-bg-secondary text-accent-primary">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-text-main">No active projects yet</h3>
              <p className="mt-1 text-xs text-text-secondary">
                Start in Project Builder to plan a project idea and create your workspace.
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
