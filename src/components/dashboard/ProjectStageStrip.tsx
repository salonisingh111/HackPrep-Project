import type { DashboardProject, ProjectStatus } from "@/lib/dashboard/types";

const STAGES: readonly { status: ProjectStatus; colorVar: string }[] = [
  { status: "Planning", colorVar: "var(--stage-1)" },
  { status: "Team Formation", colorVar: "var(--stage-2)" },
  { status: "Development", colorVar: "var(--stage-3)" },
  { status: "Submission Ready", colorVar: "var(--stage-4)" },
];

export function ProjectStageStrip({ projects }: { projects: DashboardProject[] }) {
  const total = projects.length;

  return (
    <section
      aria-labelledby="project-stages-heading"
      className="hp-fade-up hp-stagger-2 rounded-xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <h2 id="project-stages-heading" className="text-sm font-medium text-text-main">
        Project Stages
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage) => {
          const count = projects.filter((p) => p.status === stage.status).length;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <div key={stage.status} className="space-y-2">
              <p className="text-xs font-medium text-text-secondary">{stage.status}</p>
              <div className="flex items-baseline gap-1.5 border-l-2 border-border-main pl-2.5 tabular-nums">
                <span className="text-sm font-semibold text-text-main">
                  {count} {count === 1 ? "project" : "projects"}
                </span>
                <span className="text-xs text-text-muted">{pct}%</span>
              </div>
              <div
                className="h-2.5 w-full rounded-sm transition-opacity duration-150"
                style={{
                  backgroundColor: stage.colorVar,
                  opacity: count > 0 ? 1 : 0.38,
                }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
