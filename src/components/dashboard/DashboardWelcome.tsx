import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardWelcomeProps {
  userName: string;
  formattedDate: string;
}

export function DashboardWelcome({ userName, formattedDate }: DashboardWelcomeProps) {
  return (
    <section
      aria-labelledby="dashboard-welcome-heading"
      className="hp-fade-up flex flex-col justify-between gap-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] lg:flex-row lg:items-center lg:p-7"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">
          {formattedDate}
        </p>
        <h1
          id="dashboard-welcome-heading"
          className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl"
        >
          Welcome back, <span className="text-accent-primary">{userName}</span>
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          Your hackathon workspace is ready. Track your projects, manage tasks, and keep your team
          moving forward.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button asChild size="default">
          <Link href="/project-builder/idea-generator">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create New Project
          </Link>
        </Button>

        <Button asChild variant="secondary" size="default">
          <Link href="/project-builder/idea-generator">
            <Compass className="h-4 w-4 text-accent-secondary" aria-hidden="true" />
            Explore Idea Discovery
          </Link>
        </Button>
      </div>
    </section>
  );
}
