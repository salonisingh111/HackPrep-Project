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
      className="hp-fade-up flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
    >
      <div className="space-y-0.5">
        <h1
          id="dashboard-welcome-heading"
          className="text-2xl font-semibold tracking-[-0.025em] text-text-main sm:text-[26px]"
        >
          Workspace Overview
        </h1>
        <p className="text-xs text-text-secondary sm:text-sm">
          {userName} · {formattedDate}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button asChild variant="secondary" size="sm">
          <Link href="/project-builder/idea-generator">
            <Compass className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
            Explore Builder
          </Link>
        </Button>

        <Button asChild size="sm">
          <Link href="/project-builder/idea-generator">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Create New Project
          </Link>
        </Button>
      </div>
    </section>
  );
}
