"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FolderPlus } from "lucide-react";
import { readLocalSavedIdeas } from "@/lib/project-builder/local-saved-ideas";

export interface SavedProjectRow {
  id: string;
  title: string;
  idea_summary: string;
  updated_at: string;
}

interface SavedWorkSectionProps {
  projects: SavedProjectRow[];
}

export function SavedWorkSection({ projects }: SavedWorkSectionProps) {
  const [displayProjects, setDisplayProjects] = React.useState<SavedProjectRow[]>(projects);

  React.useEffect(() => {
    if (projects.length > 0) {
      setDisplayProjects(projects);
      return;
    }
    const localRows = readLocalSavedIdeas().slice(0, 5).map((item) => ({
      id: item.id,
      title: item.title,
      idea_summary: item.tagline,
      updated_at: item.updatedAt,
    }));
    setDisplayProjects(localRows);
  }, [projects]);

  return (
    <section aria-labelledby="saved-work-heading" className="space-y-5">
      <div className="flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <h2 id="saved-work-heading" className="text-xl font-semibold text-[#F4F5F2] sm:text-2xl">
            Your Saved Work
          </h2>
          <p className="text-sm text-[#A5B0AA]">
            Continue working on your previously saved ideas, analyses and blueprints.
          </p>
        </div>

        <Link
          href="/project-builder/saved-projects"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7]"
        >
          View all projects
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/86 backdrop-blur-md">
        <div className="hidden grid-cols-12 border-b border-[#9BEBC7]/12 bg-[#0B1511]/85 px-6 py-3.5 text-xs font-medium text-[#A5B0AA] md:grid">
          <div className="col-span-5">Project title</div>
          <div className="col-span-2">Project type</div>
          <div className="col-span-2">Last updated</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Open</div>
        </div>

        {displayProjects.length > 0 ? (
          <div className="divide-y divide-[#9BEBC7]/10">
            {displayProjects.map((project) => (
              <div
                key={project.id}
                className="grid gap-3 px-6 py-4 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5">
                  <p className="text-sm font-semibold text-[#F4F5F2]">{project.title}</p>
                  <p className="truncate text-xs text-[#A5B0AA]">{project.idea_summary}</p>
                </div>
                <div className="text-xs text-[#A5B0AA] md:col-span-2">Idea</div>
                <div className="text-xs text-[#A5B0AA] md:col-span-2">
                  {new Date(project.updated_at).toLocaleDateString()}
                </div>
                <div className="text-xs font-medium text-[#62E6AE] md:col-span-2">Saved</div>
                <div className="md:col-span-1 md:text-right">
                  <Link
                    href="/project-builder/saved-projects"
                    className="inline-flex min-h-[36px] items-center text-xs font-semibold text-[#62E6AE] hover:text-[#9BEBC7]"
                  >
                    Open →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-5 p-6 md:flex-row md:items-center">
            <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:gap-4">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#050B09]/85 text-[#62E6AE]">
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#F4F5F2]">
                  A place for your next big idea.
                </h3>
                <p className="mt-0.5 text-xs text-[#A5B0AA]">
                  Save an idea, analysis or blueprint to pick up where you left off.
                </p>
              </div>
            </div>

            <Link
              href="/project-builder/idea-generator"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-[#62E6AE]/35 bg-[#0B1511]/90 px-4 py-2 text-sm font-semibold text-[#62E6AE] transition-colors duration-150 hover:border-[#62E6AE] hover:bg-[#14221C]"
            >
              Generate your first idea
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
