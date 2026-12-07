import Link from "next/link";
import { ArrowRight, BookOpen, Compass, FolderKanban, Users, type LucideIcon } from "lucide-react";

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

const ACTIONS: readonly QuickAction[] = [
  {
    title: "Generate an Idea",
    description: "Discover a project idea for your next hackathon.",
    href: "/project-builder",
    icon: Compass,
  },
  {
    title: "Find Teammates",
    description: "Connect with people who have complementary skills.",
    href: "/team-hub",
    icon: Users,
  },
  {
    title: "Explore Resources",
    description: "Discover useful APIs, tools, datasets, and documentation.",
    href: "/resource-hub",
    icon: BookOpen,
  },
  {
    title: "Manage Projects",
    description: "Organize tasks, milestones, and development.",
    href: "/project-workspace",
    icon: FolderKanban,
  },
];

export function QuickAccess() {
  return (
    <section aria-labelledby="quick-access-heading" className="hp-fade-up hp-stagger-5 space-y-4">
      <div>
        <h2 id="quick-access-heading" className="text-xl font-bold text-[#F4F5F2]">
          Quick Access
        </h2>
        <p className="text-xs text-[#A5B0AA]">Jump directly into any HackPrep workspace module.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex flex-col justify-between rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85 p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#62E6AE]/45"
            >
              <div>
                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#0B1511] text-[#62E6AE] transition-colors duration-150 group-hover:border-[#62E6AE]/50 group-hover:bg-[#62E6AE]/12">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-semibold text-[#F4F5F2]">{action.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A5B0AA]">
                  {action.description}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#62E6AE] group-hover:text-[#9BEBC7]">
                Open module
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
