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
      className="hp-fade-up flex flex-col justify-between gap-6 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/85 p-6 backdrop-blur-md lg:flex-row lg:items-center lg:p-7"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
          {formattedDate}
        </p>
        <h1
          id="dashboard-welcome-heading"
          className="text-2xl font-bold tracking-tight text-[#F4F5F2] sm:text-3xl"
        >
          Welcome back, <span className="text-[#62E6AE]">{userName}</span>
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#A5B0AA] sm:text-base">
          Your hackathon workspace is ready. Track your projects, manage tasks, and keep your team
          moving forward.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button asChild size="default">
          <Link href="/project-builder">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create New Project
          </Link>
        </Button>

        <Button asChild variant="secondary" size="default">
          <Link href="/project-builder">
            <Compass className="h-4 w-4 text-[#9BEBC7]" aria-hidden="true" />
            Explore Project Builder
          </Link>
        </Button>
      </div>
    </section>
  );
}
