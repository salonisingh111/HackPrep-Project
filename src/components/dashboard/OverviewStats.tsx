import { CalendarClock, CheckSquare, FolderKanban, Users } from "lucide-react";
import type { DashboardSummary } from "@/lib/dashboard/types";
import { StatCard } from "./StatCard";

interface OverviewStatsProps {
  summary: DashboardSummary;
}

export function OverviewStats({ summary }: OverviewStatsProps) {
  return (
    <section
      aria-label="Workspace Overview"
      className="hp-fade-up hp-stagger-1 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        label="Active Projects"
        count={summary.activeProjectsCount}
        detail="Projects you actively participate in"
        icon={FolderKanban}
      />
      <StatCard
        label="Pending Tasks"
        count={summary.pendingTasksCount}
        detail="Incomplete tasks assigned to you"
        icon={CheckSquare}
      />
      <StatCard
        label="My Teams"
        count={summary.myTeamsCount}
        detail="Hackathon teams you belong to"
        icon={Users}
      />
      <StatCard
        label="Upcoming Deadlines"
        count={summary.upcomingDeadlinesCount}
        detail="Scheduled tasks and milestones"
        icon={CalendarClock}
      />
    </section>
  );
}
