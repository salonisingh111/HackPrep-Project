"use client";

import * as React from "react";
import type { DashboardData, TaskStatus } from "@/lib/dashboard/types";
import { AppShell } from "@/components/app-shell/AppShell";
import { DashboardPipelineCard } from "./DashboardPipelineCard";
import { DashboardWelcome } from "./DashboardWelcome";
import { HackathonArchivePreview } from "./HackathonArchivePreview";
import { HackPrepJourney } from "./HackPrepJourney";
import { MyTasks } from "./MyTasks";
import { OnboardingEmptyState } from "./OnboardingEmptyState";
import { OverviewStats } from "./OverviewStats";
import { ProjectHealthPanel } from "./ProjectHealthPanel";
import { ProjectsOverviewTable } from "./ProjectsOverviewTable";
import { ProjectStageStrip } from "./ProjectStageStrip";
import { QuickAccess } from "./QuickAccess";
import { TeamActivity } from "./TeamActivity";
import { UpcomingDeadlines } from "./UpcomingDeadlines";

interface DashboardClientProps {
  userName: string;
  userEmail: string;
  formattedDate: string;
  initialData: DashboardData;
}

export function DashboardClient({
  userName,
  userEmail,
  formattedDate,
  initialData,
}: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [tasks, setTasks] = React.useState(initialData.tasks);
  const [updatingTaskId, setUpdatingTaskId] = React.useState<string | null>(null);
  const [taskError, setTaskError] = React.useState<string | null>(null);

  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = query
    ? initialData.projects.filter(
        (p) => p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
      )
    : initialData.projects;
  const filteredTasks = query
    ? tasks.filter(
        (t) => t.title.toLowerCase().includes(query) || t.projectName.toLowerCase().includes(query)
      )
    : tasks;

  const handleTaskStatusChange = async (taskId: string, nextStatus: TaskStatus) => {
    setTaskError(null);
    setUpdatingTaskId(taskId);
    try {
      const response = await fetch(`/api/dashboard/tasks/${encodeURIComponent(taskId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await response.json()) as { data: unknown; error: string | null };
      if (!response.ok || json.error) {
        setTaskError(json.error ?? "Failed to update task status.");
        return;
      }
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)));
    } catch {
      setTaskError("Network error while updating task status.");
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const unreadCount = initialData.notifications.filter((n) => !n.isRead).length;
  const liveSummary = {
    ...initialData.summary,
    pendingTasksCount: tasks.filter((t) => t.status !== "completed").length,
  };

  return (
    <AppShell
      pageTitle="Dashboard"
      userName={userName}
      userEmail={userEmail}
      unreadNotificationsCount={unreadCount}
    >
      <div className="mx-auto max-w-[1320px] space-y-6">
        <DashboardWelcome userName={userName} formattedDate={formattedDate} />
        <OverviewStats summary={liveSummary} />
        <HackPrepJourney journey={initialData.journey} />
        <DashboardPipelineCard
          projects={initialData.projects}
          activeProjectsCount={liveSummary.activeProjectsCount}
        />
        <ProjectStageStrip projects={initialData.projects} />
        <ProjectsOverviewTable
          projects={filteredProjects}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <OnboardingEmptyState onboarding={initialData.onboarding} />
        <div className="grid gap-6 xl:grid-cols-2">
          <MyTasks
            tasks={filteredTasks}
            updatingTaskId={updatingTaskId}
            errorMessage={taskError}
            onStatusChange={handleTaskStatusChange}
          />
          <UpcomingDeadlines deadlines={initialData.deadlines} />
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <TeamActivity activities={initialData.activities} />
          <ProjectHealthPanel
            projects={initialData.projectHealth}
            hasActiveProjects={initialData.hasActiveProjects}
          />
        </div>
        <QuickAccess />
        <HackathonArchivePreview records={initialData.archiveRecords} />
      </div>
    </AppShell>
  );
}
