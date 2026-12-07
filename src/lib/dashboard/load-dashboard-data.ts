import "server-only";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import type {
  DashboardArchiveRecord,
  DashboardData,
  DashboardDeadline,
  DashboardNotification,
  DashboardProject,
  DashboardTask,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from "./types";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getServerClient() {
  const { data: env, error } = resolveEnv();
  if (error || !env) return null;
  if (process.env.SUPABASE_SECRET_KEY?.trim()) {
    return createAdminClient();
  }
  return createContextClient();
}

function isMissingRelationError(code: string | undefined, message: string | undefined): boolean {
  const msg = (message ?? "").toLowerCase();
  return code === "42P01" || code === "PGRST205" || msg.includes("could not find the table");
}

function normalizeProjectStatus(raw: string | null | undefined): ProjectStatus {
  const valid: ProjectStatus[] = [
    "Planning",
    "Team Formation",
    "Development",
    "Submission Ready",
    "Completed",
  ];
  return valid.find((s) => s === raw) ?? "Planning";
}

function computeUrgency(dueAt: string): "overdue" | "soon" | "upcoming" {
  const diffMs = new Date(dueAt).getTime() - Date.now();
  if (diffMs < 0) return "overdue";
  if (diffMs <= 1000 * 60 * 60 * 48) return "soon";
  return "upcoming";
}

function createEmptyDashboard(missingTables: string[]): DashboardData {
  return {
    summary: {
      activeProjectsCount: 0,
      pendingTasksCount: 0,
      myTeamsCount: 0,
      upcomingDeadlinesCount: 0,
    },
    projects: [],
    tasks: [],
    deadlines: [],
    activities: [],
    notifications: [],
    archiveRecords: [],
    onboarding: {
      hasIdeaOrProject: false,
      hasTeam: false,
      hasActiveDevelopment: false,
    },
    missingTables,
    hasSavedIdeas: false,
  };
}

export async function loadDashboardData(userId: string): Promise<DashboardData> {
  const client = getServerClient();
  if (!client) {
    return createEmptyDashboard(["supabase_env_not_configured"]);
  }

  const missingTables: string[] = [];
  const isUuidUser = UUID_REGEX.test(userId);
  const empty = createEmptyDashboard(missingTables);

  // Always check verified Hackathon Archive records (publicly readable if table exists)
  const archiveRes = await client
    .from("hackathon_winners")
    .select("id, hackathon_name, year, project_name, problem_statement")
    .eq("is_verified", true)
    .order("year", { ascending: false })
    .limit(3);

  if (archiveRes.error) {
    if (isMissingRelationError(archiveRes.error.code, archiveRes.error.message)) {
      missingTables.push("hackathon_winners");
    }
  } else if (Array.isArray(archiveRes.data)) {
    empty.archiveRecords = archiveRes.data.map(
      (row): DashboardArchiveRecord => ({
        id: String(row.id),
        hackathonName: String(row.hackathon_name ?? ""),
        organizer: null,
        year: Number(row.year ?? 0),
        domain: String(row.problem_statement ?? ""),
        projectName: String(row.project_name ?? ""),
      })
    );
  }

  // User-scoped relational tables use UUID auth.users / profiles IDs.
  if (!isUuidUser) {
    const tablesToProbe = [
      "projects",
      "teams",
      "workspaces",
      "tasks",
      "milestones",
      "notifications",
      "activities",
      "saved_ideas",
    ] as const;

    for (const table of tablesToProbe) {
      const probe = await client.from(table).select("id").limit(1);
      if (probe.error && isMissingRelationError(probe.error.code, probe.error.message)) {
        missingTables.push(table);
      }
    }
    return empty;
  }

  // UUID user: load owned projects, teams, tasks, milestones, notifications, activities, saved_ideas
  const [projectsRes, teamsRes, workspacesRes, tasksRes, milestonesRes, notifRes, ideasRes] =
    await Promise.all([
      client
        .from("projects")
        .select("id, title, idea_summary, status, deadline")
        .eq("owner_id", userId)
        .order("updated_at", { ascending: false }),
      client.from("team_members").select("team_id").eq("user_id", userId),
      client.from("workspaces").select("id, name, project_id, team_id").eq("owner_id", userId),
      client
        .from("tasks")
        .select("id, workspace_id, title, status, priority, due_at, assignee_id")
        .eq("assignee_id", userId)
        .order("due_at", { ascending: true, nullsFirst: false }),
      client
        .from("milestones")
        .select("id, workspace_id, title, is_completed, target_date")
        .eq("is_completed", false)
        .not("target_date", "is", null),
      client
        .from("notifications")
        .select("id, title, category, href, is_read, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
      client.from("saved_ideas").select("id").eq("user_id", userId).limit(1),
    ]);

  if (projectsRes.error && isMissingRelationError(projectsRes.error.code, projectsRes.error.message)) {
    missingTables.push("projects");
  }
  if (teamsRes.error && isMissingRelationError(teamsRes.error.code, teamsRes.error.message)) {
    missingTables.push("team_members");
  }
  if (workspacesRes.error && isMissingRelationError(workspacesRes.error.code, workspacesRes.error.message)) {
    missingTables.push("workspaces");
  }
  if (tasksRes.error && isMissingRelationError(tasksRes.error.code, tasksRes.error.message)) {
    missingTables.push("tasks");
  }
  if (milestonesRes.error && isMissingRelationError(milestonesRes.error.code, milestonesRes.error.message)) {
    missingTables.push("milestones");
  }
  if (notifRes.error && isMissingRelationError(notifRes.error.code, notifRes.error.message)) {
    missingTables.push("notifications");
  }
  if (ideasRes.error && isMissingRelationError(ideasRes.error.code, ideasRes.error.message)) {
    missingTables.push("saved_ideas");
  }

  const workspaces = Array.isArray(workspacesRes.data) ? workspacesRes.data : [];
  const workspaceNameMap = new Map(workspaces.map((w) => [String(w.id), String(w.name ?? "Workspace")]));

  const rawTasks = Array.isArray(tasksRes.data) ? tasksRes.data : [];
  const tasks: DashboardTask[] = rawTasks.map((t) => ({
    id: String(t.id),
    title: String(t.title ?? ""),
    projectName: workspaceNameMap.get(String(t.workspace_id)) ?? "Project Workspace",
    workspaceHref: `/project-workspace?workspaceId=${encodeURIComponent(String(t.workspace_id))}`,
    priority: (t.priority as TaskPriority) ?? "medium",
    dueAt: t.due_at ? String(t.due_at) : null,
    status: (t.status as TaskStatus) ?? "todo",
    canUpdate: true,
  }));

  const rawProjects = Array.isArray(projectsRes.data) ? projectsRes.data : [];
  const projects: DashboardProject[] = rawProjects.map((p) => {
    const linkedWs = workspaces.find((w) => String(w.project_id) === String(p.id));
    const wsTasks = linkedWs ? tasks.filter((t) => t.workspaceHref.includes(String(linkedWs.id))) : [];
    const completed = wsTasks.filter((t) => t.status === "completed").length;

    return {
      id: String(p.id),
      title: String(p.title ?? ""),
      description: String(p.idea_summary ?? ""),
      status: normalizeProjectStatus(p.status ? String(p.status) : null),
      completedTasks: completed,
      totalTasks: wsTasks.length,
      members: [],
      memberCount: 1,
      nextDeadline: p.deadline ? String(p.deadline) : null,
      workspaceHref: `/project-workspace?projectId=${encodeURIComponent(String(p.id))}`,
    };
  });

  const deadlines: DashboardDeadline[] = [];
  for (const t of tasks) {
    if (t.dueAt && t.status !== "completed") {
      deadlines.push({
        id: `task-${t.id}`,
        title: t.title,
        contextLabel: t.projectName,
        dueAt: t.dueAt,
        urgency: computeUrgency(t.dueAt),
      });
    }
  }
  const rawMilestones = Array.isArray(milestonesRes.data) ? milestonesRes.data : [];
  for (const m of rawMilestones) {
    if (m.target_date) {
      deadlines.push({
        id: `milestone-${m.id}`,
        title: String(m.title ?? ""),
        contextLabel: workspaceNameMap.get(String(m.workspace_id)) ?? "Project Milestone",
        dueAt: String(m.target_date),
        urgency: computeUrgency(String(m.target_date)),
      });
    }
  }
  deadlines.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  const notifications: DashboardNotification[] = Array.isArray(notifRes.data)
    ? notifRes.data.map((n) => ({
        id: String(n.id),
        title: String(n.title ?? ""),
        category: String(n.category ?? "workspace"),
        href: String(n.href ?? "/dashboard"),
        isRead: Boolean(n.is_read),
        createdAt: String(n.created_at),
      }))
    : [];

  const pendingTasksCount = tasks.filter((t) => t.status !== "completed").length;
  const myTeamsCount = Array.isArray(teamsRes.data) ? teamsRes.data.length : 0;
  const hasSavedIdeas = Array.isArray(ideasRes.data) && ideasRes.data.length > 0;

  return {
    summary: {
      activeProjectsCount: projects.filter((p) => p.status !== "Completed").length,
      pendingTasksCount,
      myTeamsCount,
      upcomingDeadlinesCount: deadlines.length,
    },
    projects,
    tasks,
    deadlines,
    activities: [],
    notifications,
    archiveRecords: empty.archiveRecords,
    onboarding: {
      hasIdeaOrProject: hasSavedIdeas || projects.length > 0,
      hasTeam: myTeamsCount > 0,
      hasActiveDevelopment: projects.some((p) => p.status === "Development" || p.totalTasks > 0),
    },
    missingTables,
    hasSavedIdeas,
  };
}
