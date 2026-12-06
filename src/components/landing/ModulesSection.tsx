import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ModuleItem {
  name: string;
  tag: string;
  description: string;
  href: string;
  icon: LucideIcon;
  highlights: readonly string[];
  cardClass: string;
}

const MODULES: readonly ModuleItem[] = [
  {
    name: "Project Builder",
    tag: "Ideation & Architecture",
    description: "Generate project ideas, analyze existing concepts and create technical plans.",
    href: "/project-builder",
    icon: Compass,
    highlights: ["AI Idea Generator", "Idea Analyzer", "Technical Blueprint"],
    cardClass:
      "lg:col-span-7 border-[#62E6AE]/30 bg-gradient-to-br from-[#101B16]/95 via-[#0B1511]/95 to-[#050B09]/95",
  },
  {
    name: "Dashboard",
    tag: "Central Control",
    description: "Track your projects, activities, tasks and upcoming deadlines in one place.",
    href: "/dashboard",
    icon: LayoutDashboard,
    highlights: ["Active Projects", "Deadlines"],
    cardClass: "lg:col-span-5 border-[#9BEBC7]/18 bg-[#0B1511]/90",
  },
  {
    name: "Team Hub",
    tag: "Collaboration",
    description: "Discover teammates, connect with developers and build your project team.",
    href: "/team-hub",
    icon: Users,
    highlights: ["Skill Discovery", "Role Fit"],
    cardClass: "lg:col-span-4 border-[#9BEBC7]/15 bg-[#101B16]/85",
  },
  {
    name: "Resource Hub",
    tag: "Knowledge & Archive",
    description:
      "Explore APIs, frameworks, datasets, developer tools and previous winning projects.",
    href: "/resource-hub",
    icon: BookOpen,
    highlights: ["APIs & Datasets", "Hackathon Archive"],
    cardClass: "lg:col-span-4 border-[#9BEBC7]/15 bg-[#0B1511]/85",
  },
  {
    name: "Project Workspace",
    tag: "Execution & Delivery",
    description:
      "Organize development tasks, assign responsibilities, track milestones and prepare submissions.",
    href: "/project-workspace",
    icon: FolderKanban,
    highlights: ["Milestones", "Submission Readiness"],
    cardClass: "lg:col-span-4 border-[#62E6AE]/22 bg-[#101B16]/92",
  },
];

export function ModulesSection() {
  return (
    <section id="modules" className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            Five Core Modules
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            Everything You Need to Build Your Next Hackathon Project.
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Five focused modules connected around your hackathon project workflow.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-12">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <article
                key={mod.href}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-colors duration-150 hover:border-[#62E6AE]/50",
                  mod.cardClass
                )}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#62E6AE]/30 bg-[#050B09] text-[#62E6AE]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#9BEBC7]">
                      {mod.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-[#F4F5F2]">{mod.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">{mod.description}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {mod.highlights.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-[#9BEBC7]/15 bg-[#050B09]/80 px-2.5 py-1 text-xs text-[#A5B0AA]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-[#9BEBC7]/10 pt-3">
                  <Link
                    href="#hero-login"
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7]"
                  >
                    Explore Module
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
