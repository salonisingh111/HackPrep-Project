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

interface ModulePreviewItem {
  name: string;
  description: string;
  href: string;
  icon: LucideIcon;
  spanClass: string;
}

const MODULES: readonly ModulePreviewItem[] = [
  {
    name: "Dashboard",
    description:
      "A central overview of your profile, active projects, notifications, and upcoming hackathon deadlines.",
    href: "/dashboard",
    icon: LayoutDashboard,
    spanClass: "lg:col-span-3",
  },
  {
    name: "Project Builder",
    description:
      "Generate project concepts, analyze your own idea, and structure technical blueprints with stack recommendations.",
    href: "/project-builder",
    icon: Compass,
    spanClass: "lg:col-span-3",
  },
  {
    name: "Team Hub",
    description:
      "Discover teammates with complementary skills, form teams, and coordinate roles.",
    href: "/team-hub",
    icon: Users,
    spanClass: "lg:col-span-2",
  },
  {
    name: "Resource Hub",
    description:
      "Browse developer tools, APIs, datasets, learning guides, and verified hackathon project archives.",
    href: "/resource-hub",
    icon: BookOpen,
    spanClass: "lg:col-span-2",
  },
  {
    name: "Project Workspace",
    description:
      "Manage sprint tasks, milestones, documentation, and final hackathon submission checklists.",
    href: "/project-workspace",
    icon: FolderKanban,
    spanClass: "lg:col-span-2",
  },
];

export function ModulesSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-10 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            Platform Architecture
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
            Explore the Five Modules
          </h2>
          <p className="text-base text-[#A5B0AA]">
            Each module lives on its own dedicated page after sign-in so your workspace stays fast
            and focused.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.href}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/90 p-6 transition-colors duration-150 hover:border-[#62E6AE]/45",
                  mod.spanClass
                )}
              >
                <div>
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#050B09] text-[#62E6AE]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#F4F5F2]">{mod.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5B0AA]">{mod.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#9BEBC7]/10">
                  <Link
                    href={mod.href}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7]"
                  >
                    Explore {mod.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
