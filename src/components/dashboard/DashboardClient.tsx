"use client";

import * as React from "react";
import type { DashboardData, DashboardNotification, TaskStatus } from "@/lib/dashboard/types";
import { AppShell } from "@/components/app-shell/AppShell";
import { ActiveProjects } from "./ActiveProjects";
import { DashboardWelcome } from "./DashboardWelcome";
import { HackathonArchivePreview } from "./HackathonArchivePreview";
import { MyTasks } from "./MyTasks";
import { NotificationsPanel } from "./NotificationsPanel";
import { OnboardingEmptyState } from "./OnboardingEmptyState";
import { OverviewStats } from "./OverviewStats";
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
  const [notifications, setNotifications] = React.useState(initialData.notifications);
  const [updatingTaskId, setUpdatingTaskId] = React.useState<string | null>(null);
  const [taskError, setTaskError] = React.useState<string | null>(null);
  const [notifError, setNotifError] = React.useState<string | null>(null);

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

  const handleNotificationOpen = async (item: DashboardNotification) => {
    if (item.isRead) return;
    setNotifError(null);
    try {
      const response = await fetch(`/api/dashboard/notifications/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
      });
      const json = (await response.json()) as { data: unknown; error: string | null };
      if (!response.ok || json.error) {
        setNotifError(json.error ?? "Could not mark notification as read.");
        return;
      }
      setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
    } catch {
      setNotifError("Network error while updating notification.");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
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
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="mx-auto max-w-[1360px] space-y-6">
        <DashboardWelcome userName={userName} formattedDate={formattedDate} />
        <OverviewStats summary={liveSummary} />
        <OnboardingEmptyState onboarding={initialData.onboarding} />
        <ActiveProjects projects={filteredProjects} />
        <div className="grid gap-6 xl:grid-cols-2">
          <MyTasks tasks={filteredTasks} updatingTaskId={updatingTaskId} errorMessage={taskError} onStatusChange={handleTaskStatusChange} />
          <UpcomingDeadlines deadlines={initialData.deadlines} />
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <TeamActivity activities={initialData.activities} />
          <NotificationsPanel notifications={notifications} errorMessage={notifError} onMarkReadAndOpen={handleNotificationOpen} />
        </div>
        <QuickAccess />
        <HackathonArchivePreview records={initialData.archiveRecords} />
      </div>
    </AppShell>
  );
}
