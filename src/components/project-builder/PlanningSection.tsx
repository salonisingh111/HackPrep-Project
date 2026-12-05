import Link from "next/link";
import {
  ArrowRight,
  Check,
  Columns2,
  GraduationCap,
  Layers,
  Target,
  type LucideIcon,
} from "lucide-react";

interface PlanningToolRow {
  title: string;
  description: string;
  tags: string;
  href: string;
  icon: LucideIcon;
}

const BLUEPRINT_ITEMS = [
  "Frontend, backend & languages",
  "Frameworks, libraries & database",
  "APIs, integrations & architecture",
] as const;

const PLANNING_ROWS: readonly PlanningToolRow[] = [
  {
    title: "Feasibility & MVP",
    description: "Find a realistic scope for your time and ambition.",
    tags: "Complexity · Time · MVP scope · Risks · What to postpone",
    href: "/project-builder/feasibility-mvp",
    icon: Target,
  },
  {
    title: "Skill Gap Analysis",
    description: "Know what you need, and what to learn next.",
    tags: "Required & existing skills · Gaps · Priorities · Team roles",
    href: "/project-builder/skill-gap-analysis",
    icon: GraduationCap,
  },
  {
    title: "Project Comparison",
    description: "Choose confidently between 2–4 project ideas.",
    tags: "Difficulty · Skills · Effort · MVP · Dependencies · Risks",
    href: "/project-builder/project-comparison",
    icon: Columns2,
  },
];

export function PlanningSection() {
  return (
    <section aria-labelledby="plan-project-heading" className="space-y-5">
      <div className="space-y-1">
        <h2 id="plan-project-heading" className="text-xl font-semibold text-[#F4F5F2] sm:text-2xl">
          Plan Your Project
        </h2>
        <p className="text-sm text-[#A5B0AA]">
          Turn your selected idea into a realistic development plan.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Featured Card: Technical Blueprint */}
        <Link
          href="/project-builder/technical-blueprint"
          className="group flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/86 p-6 backdrop-blur-md transition-colors duration-150 hover:border-[#62E6AE]/50 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9BEBC7]">
                <Layers className="h-4 w-4 text-[#62E6AE]" aria-hidden="true" />
                <span>Design Your Foundation</span>
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#A5B0AA] transition-transform duration-150 group-hover:translate-x-1 group-hover:text-[#62E6AE]"
                aria-hidden="true"
              />
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#F4F5F2]">
              Technical Blueprint
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">
              Define how your project will be built, from the first screen to deployment.
            </p>

            <ul className="mt-6 space-y-2.5">
              {BLUEPRINT_ITEMS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-[#A5B0AA]">
                  <Check className="h-4 w-4 shrink-0 text-[#62E6AE]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[#9BEBC7]/10 pt-4 text-sm font-semibold text-[#62E6AE]">
            <span>Build your development roadmap</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </Link>

        {/* Right Stacked Tools Panel */}
        <div className="divide-y divide-[#9BEBC7]/12 overflow-hidden rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/86 backdrop-blur-md lg:col-span-7">
          {PLANNING_ROWS.map((row) => {
            const Icon = row.icon;
            return (
              <Link
                key={row.href}
                href={row.href}
                className="group flex min-h-[108px] items-center justify-between gap-4 p-5 transition-colors duration-150 hover:bg-[#14221C]/90 sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#050B09]/85 text-[#62E6AE]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-[#F4F5F2] transition-colors duration-150 group-hover:text-[#9BEBC7]">
                      {row.title}
                    </h3>
                    <p className="text-sm text-[#A5B0AA]">{row.description}</p>
                    <p className="pt-0.5 text-xs text-[#A5B0AA]/80">{row.tags}</p>
                  </div>
                </div>

                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#62E6AE] transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
