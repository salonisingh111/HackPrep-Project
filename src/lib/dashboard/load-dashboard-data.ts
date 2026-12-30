import "server-only";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import { shouldAllowNotificationType } from "@/lib/notifications/server";
import { loadUserSettings } from "@/lib/settings/server";
import { buildProjectHealthItems, type RawProjectRow, type RawWorkspaceMilestoneRow, type RawWorkspaceRow, type RawWorkspaceTaskRow } from "./project-health";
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
    projectHealth: [],
    hasActiveProjects: false,
    archiveRecords: [],
    onboarding: {
      hasIdeaOrProject: false,
      hasTeam: false,
      hasActiveDevelopment: false,
    },
    journey: {
      hasSavedIdea: false,
      hasValidation: false,
      hasBlueprint: false,
      hasApprovedBlueprint: false,
      hasTeam: false,
      hasWorkspaceProject: false,
      hasSubmissionReady: false,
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

  // User-scoped relational tables support both login_database text IDs and Supabase Auth UUIDs.
  const [projectsRes, teamsRes, ownedTeamsRes, workspacesRes, tasksRes, notifRes, ideasRes, valsRes, bpsRes, wsV2Res] =
    await Promise.all([
      client
        .from("projects")
        .select("id, title, idea_summary, status, deadline")
        .eq("owner_id", userId)
        .order("updated_at", { ascending: false }),
      client.from("team_members").select("team_id").eq("user_id", userId),
      client.from("teams").select("id").eq("owner_id", userId),
      client.from("workspaces").select("id, name, project_id, team_id").eq("owner_id", userId),
      client
        .from("tasks")
        .select("id, workspace_id, title, status, priority, due_at, assignee_id")
        .eq("assignee_id", userId)
        .order("due_at", { ascending: true, nullsFirst: false }),
      client
        .from("notifications")
        .select("id, type, title, category, href, is_read, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10),
      client.from("saved_ideas").select("id").eq("user_id", userId).limit(1),
      client.from("project_validations").select("id").eq("user_id", userId).limit(1),
      client.from("project_blueprints").select("id, status").eq("user_id", userId).limit(10),
      client.from("workspace_projects").select("id, status").eq("owner_id", userId).limit(10),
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
  if (notifRes.error && isMissingRelationError(notifRes.error.code, notifRes.error.message)) {
    missingTables.push("notifications");
  }
  if (ideasRes.error && isMissingRelationError(ideasRes.error.code, ideasRes.error.message)) {
    missingTables.push("saved_ideas");
  }

  const authorizedTeamIds = Array.from(
    new Set([
      ...(Array.isArray(teamsRes.data) ? teamsRes.data.map((r) => String(r.team_id)) : []),
      ...(Array.isArray(ownedTeamsRes.data) ? ownedTeamsRes.data.map((r) => String(r.id)) : []),
    ])
  );

  const teamWorkspacesRes =
    authorizedTeamIds.length > 0
      ? await client
          .from("workspaces")
          .select("id, name, project_id, team_id")
          .in("team_id", authorizedTeamIds)
      : { data: [], error: null };

  const workspaceById = new Map<string, Record<string, unknown>>();
  for (const row of Array.isArray(workspacesRes.data) ? workspacesRes.data : []) {
    workspaceById.set(String(row.id), row);
  }
  for (const row of Array.isArray(teamWorkspacesRes.data) ? teamWorkspacesRes.data : []) {
    workspaceById.set(String(row.id), row);
  }

  const workspaces = Array.from(workspaceById.values());
  const authorizedWorkspaceIds = workspaces.map((w) => String(w.id));
  const workspaceNameMap = new Map(workspaces.map((w) => [String(w.id), String(w.name ?? "Workspace")]));

  const ownedProjectRows = Array.isArray(projectsRes.data) ? projectsRes.data : [];
  const ownedProjectIdSet = new Set(ownedProjectRows.map((p) => String(p.id)));
  const extraProjectIds = Array.from(
    new Set(
      workspaces
        .map((w) => (w.project_id ? String(w.project_id) : null))
        .filter((pid): pid is string => Boolean(pid && !ownedProjectIdSet.has(pid)))
    )
  );

  const [teamProjectsRes, wsTasksRes, milestonesRes] = await Promise.all([
    extraProjectIds.length > 0
      ? client
          .from("projects")
          .select("id, title, idea_summary, status, deadline")
          .in("id", extraProjectIds)
      : Promise.resolve({ data: [], error: null }),
    authorizedWorkspaceIds.length > 0
      ? client
          .from("tasks")
          .select("id, workspace_id, title, status, due_at")
          .in("workspace_id", authorizedWorkspaceIds)
      : Promise.resolve({ data: [], error: null }),
    authorizedWorkspaceIds.length > 0
      ? client
          .from("milestones")
          .select("id, workspace_id, title, is_completed, target_date")
          .in("workspace_id", authorizedWorkspaceIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (milestonesRes.error && isMissingRelationError(milestonesRes.error.code, milestonesRes.error.message)) {
    missingTables.push("milestones");
  }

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

  const rawProjects = ownedProjectRows;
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
    if (!m.is_completed && m.target_date) {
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

  const authorizedProjects: RawProjectRow[] = [
    ...ownedProjectRows,
    ...(Array.isArray(teamProjectsRes.data) ? teamProjectsRes.data : []),
  ].map((p) => ({
    id: String(p.id),
    title: String(p.title ?? "Untitled Project"),
    status: normalizeProjectStatus(p.status ? String(p.status) : null),
    deadline: p.deadline ? String(p.deadline) : null,
  }));

  const authorizedWorkspacesForHealth: RawWorkspaceRow[] = workspaces.map((w) => ({
    id: String(w.id),
    project_id: w.project_id ? String(w.project_id) : null,
  }));

  const workspaceTasksForHealth: RawWorkspaceTaskRow[] = (
    Array.isArray(wsTasksRes.data) ? wsTasksRes.data : []
  ).map((t) => ({
    id: String(t.id),
    workspace_id: String(t.workspace_id),
    title: String(t.title ?? ""),
    status: String(t.status ?? "todo"),
    due_at: t.due_at ? String(t.due_at) : null,
  }));

  const workspaceMilestonesForHealth: RawWorkspaceMilestoneRow[] = rawMilestones.map((m) => ({
    id: String(m.id),
    workspace_id: String(m.workspace_id),
    title: String(m.title ?? ""),
    is_completed: Boolean(m.is_completed),
    target_date: m.target_date ? String(m.target_date) : null,
  }));

  const { items: projectHealth, hasActiveProjects } = buildProjectHealthItems({
    projects: authorizedProjects,
    workspaces: authorizedWorkspacesForHealth,
    tasks: workspaceTasksForHealth,
    milestones: workspaceMilestonesForHealth,
  });

  const settings = await loadUserSettings(userId);
  const notifications: DashboardNotification[] = Array.isArray(notifRes.data)
    ? notifRes.data
        .filter((n) =>
          shouldAllowNotificationType(
            String(n.type ?? n.category ?? "workspace"),
            settings.notifications
          )
        )
        .map((n) => ({
          id: String(n.id),
          title: String(n.title ?? ""),
          category: String(n.type ?? n.category ?? "workspace"),
          href: String(n.href ?? "/dashboard"),
          isRead: Boolean(n.is_read),
          createdAt: String(n.created_at),
        }))
    : [];

  const pendingTasksCount = tasks.filter((t) => t.status !== "completed").length;
  const myTeamsCount = authorizedTeamIds.length;
  const hasSavedIdeas = Array.isArray(ideasRes.data) && ideasRes.data.length > 0;
  const hasValidation = !valsRes.error && Array.isArray(valsRes.data) && valsRes.data.length > 0;
  const bpRows = !bpsRes.error && Array.isArray(bpsRes.data) ? (bpsRes.data as { status?: string }[]) : [];
  const hasBlueprint = bpRows.length > 0;
  const hasApprovedBlueprint = bpRows.some((b) => b.status === "approved");
  const wsV2Rows = !wsV2Res.error && Array.isArray(wsV2Res.data) ? (wsV2Res.data as { status?: string }[]) : [];
  const hasWorkspaceProject = wsV2Rows.length > 0 || projects.length > 0;
  const hasSubmissionReady = projects.some((p) => p.status === "Submission Ready") || wsV2Rows.some((w) => w.status === "submitted");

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
    projectHealth,
    hasActiveProjects,
    archiveRecords: empty.archiveRecords,
    onboarding: {
      hasIdeaOrProject: hasSavedIdeas || projects.length > 0,
      hasTeam: myTeamsCount > 0,
      hasActiveDevelopment: projects.some((p) => p.status === "Development" || p.totalTasks > 0),
    },
    journey: {
      hasSavedIdea: hasSavedIdeas,
      hasValidation,
      hasBlueprint,
      hasApprovedBlueprint,
      hasTeam: myTeamsCount > 0,
      hasWorkspaceProject,
      hasSubmissionReady,
    },
    missingTables,
    hasSavedIdeas,
  };
}
