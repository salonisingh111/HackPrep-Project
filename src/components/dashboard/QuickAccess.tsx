import Link from "next/link";
import { ArrowRight, BookOpen, Compass, FolderKanban, Users, type LucideIcon } from "lucide-react";

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

const ACTIONS: readonly QuickAction[] = [
  { title: "Generate an Idea", description: "Discover a project idea for your next hackathon.", href: "/project-builder/idea-generator", icon: Compass },
  { title: "Find Teammates", description: "Connect with people who have complementary skills.", href: "/team-hub", icon: Users },
  { title: "Explore Resources", description: "Discover useful APIs, tools, datasets, and documentation.", href: "/resource-hub", icon: BookOpen },
  { title: "Manage Projects", description: "Organize tasks, milestones, and development.", href: "/project-workspace", icon: FolderKanban },
];

export function QuickAccess() {
  return (
    <section aria-labelledby="quick-access-heading" className="hp-fade-up hp-stagger-5 space-y-4">
      <div>
        <h2 id="quick-access-heading" className="text-xl font-bold text-text-main">Quick Access</h2>
        <p className="text-xs text-text-secondary">Jump directly into any HackPrep workspace module.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ACTIONS.map((action, idx) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              style={{ animationDelay: `${idx * 55}ms` }}
              className="hp-fade-up hp-card-interactive group flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
            >
              <div>
                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent-primary/25 bg-bg-secondary text-accent-primary transition-colors duration-150 group-hover:border-accent-primary/50 group-hover:bg-accent-soft">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-semibold text-text-main">{action.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">{action.description}</p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary group-hover:text-accent-secondary">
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
