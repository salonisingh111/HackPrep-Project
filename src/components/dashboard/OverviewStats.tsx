import type { DashboardSummary } from "@/lib/dashboard/types";
import { StatCard } from "./StatCard";

interface OverviewStatsProps {
  summary: DashboardSummary;
}

export function OverviewStats({ summary }: OverviewStatsProps) {
  return (
    <section
      aria-label="Workspace Overview Metrics"
      className="hp-fade-up hp-stagger-1 grid divide-y divide-divider rounded-xl border border-border-main bg-bg-card shadow-[var(--shadow-card)] sm:grid-cols-2 sm:divide-y-0 sm:divide-x xl:grid-cols-4"
    >
      <StatCard
        label="Active Projects"
        count={summary.activeProjectsCount}
        highlight={summary.activeProjectsCount > 0 ? "Active" : undefined}
        detail="participating workspaces"
      />
      <StatCard
        label="Pending Tasks"
        count={summary.pendingTasksCount}
        highlight={summary.pendingTasksCount > 0 ? "Open" : undefined}
        detail="assigned to you"
      />
      <StatCard
        label="My Teams"
        count={summary.myTeamsCount}
        detail="hackathon teams joined"
      />
      <StatCard
        label="Upcoming Deadlines"
        count={summary.upcomingDeadlinesCount}
        detail="tasks & milestones"
      />
    </section>
  );
}
