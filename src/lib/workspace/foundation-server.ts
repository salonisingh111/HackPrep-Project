import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadBlueprintById, loadBlueprintsForUser } from "@/lib/blueprint/server";
import { getDbClient } from "@/lib/notifications/server";
import { loadValidationById } from "@/lib/project-validator/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { computeBlueprintTaskDiff, extractBlueprintDocMap } from "./blueprint-import";
import { classifyWorkspaceError, emptySetupHealth, probeWorkspaceSetupHealth } from "./error-classifier";
import {
  emptyTaskCounts,
  mapActivityRow,
  mapCheckinRow,
  mapDocumentRow,
  mapDocumentVersionRow,
  mapJudgingRow,
  mapMilestoneRow,
  mapProjectRow,
  mapSubtaskRow,
  mapCommentRow,
  mapSubmissionItemRow,
  mapTaskRow,
} from "./mappers";
import type {
  ImportableBlueprintSummary,
  WorkspaceHubData,
  WorkspaceMember,
  WorkspaceProjectFullData,
  WorkspaceProjectSummary,
  WorkspaceTaskCounts,
  WorkspaceTeamSummary,
} from "./types";

/**
 * Uses the user's RLS-enforced Supabase SSR client when authenticated via Supabase Auth,
 * falling back to getDbClient() for login_database cookie sessions (guarded by server membership checks).
 */
export async function getWorkspaceClient(): Promise<{ client: SupabaseClient; usesRls: boolean } | null> {
  const ssrClient = await createSupabaseServerClient();
  if (ssrClient) {
    const { data } = await ssrClient.auth.getUser();
    if (data.user) return { client: ssrClient, usesRls: true };
  }
  const db = getDbClient();
  return db ? { client: db, usesRls: false } : null;
}

async function loadTeamsAndMembers(client: SupabaseClient, userId: string): Promise<{
  teams: WorkspaceTeamSummary[];
  profileMap: Map<string, WorkspaceMember>;
}> {
  const [teamsRes, membersRes, profilesRes] = await Promise.all([
    client.from("teams").select("id, name, owner_id"),
    client.from("team_members").select("team_id, user_id, role"),
    client.from("user_profiles").select("user_id, full_name, username, avatar_url"),
  ]);

  const profileMap = new Map<string, WorkspaceMember>();
  if (Array.isArray(profilesRes.data)) {
    for (const p of profilesRes.data as Record<string, unknown>[]) {
      const uid = String(p.user_id);
      profileMap.set(uid, {
        userId: uid,
        fullName: String(p.full_name || p.username || "Builder"),
        username: String(p.username || ""),
        avatarUrl: String(p.avatar_url || ""),
        role: "member",
      });
    }
  }

  const rawMembers = Array.isArray(membersRes.data) ? (membersRes.data as Record<string, unknown>[]) : [];
  const rawTeams = Array.isArray(teamsRes.data) ? (teamsRes.data as Record<string, unknown>[]) : [];

  const teams: WorkspaceTeamSummary[] = [];
  for (const t of rawTeams) {
    const tid = String(t.id);
    const ownerId = String(t.owner_id);
    const teamMembersRows = rawMembers.filter((m) => String(m.team_id) === tid);
    const isUserInTeam = ownerId === userId || teamMembersRows.some((m) => String(m.user_id) === userId);
    if (!isUserInTeam) continue;

    const membersMap = new Map<string, WorkspaceMember>();
    const ownerProf = profileMap.get(ownerId);
    membersMap.set(ownerId, {
      userId: ownerId,
      fullName: ownerProf?.fullName ?? "Team Owner",
      username: ownerProf?.username ?? "",
      avatarUrl: ownerProf?.avatarUrl ?? "",
      role: "owner",
    });

    for (const row of teamMembersRows) {
      const uid = String(row.user_id);
      const prof = profileMap.get(uid);
      membersMap.set(uid, {
        userId: uid,
        fullName: prof?.fullName ?? "Teammate",
        username: prof?.username ?? "",
        avatarUrl: prof?.avatarUrl ?? "",
        role: String(row.role ?? (uid === ownerId ? "owner" : "member")),
      });
    }

    teams.push({
      id: tid,
      name: String(t.name ?? "Team"),
      ownerId,
      members: Array.from(membersMap.values()),
    });
  }

  return { teams, profileMap };
}

export async function loadAccessibleWorkspaceProjects(
  client: SupabaseClient,
  userId: string
): Promise<{
  projects: WorkspaceProjectSummary[];
  teams: WorkspaceTeamSummary[];
  missingTables: string[];
  loadStatus: "ok" | "setup_missing" | "auth_expired" | "server_error";
  errorDetails: string | null;
}> {
  const missingTables: string[] = [];
  const [{ teams, profileMap }, projRes] = await Promise.all([
    loadTeamsAndMembers(client, userId),
    client.from("workspace_projects").select("*").order("updated_at", { ascending: false }),
  ]);

  if (projRes.error) {
    const classified = classifyWorkspaceError(projRes.error.code, projRes.error.message);
    if (classified === "setup_missing") {
      missingTables.push("workspace_projects");
    }
    return {
      projects: [],
      teams,
      missingTables,
      loadStatus: classified,
      errorDetails: `${projRes.error.code ?? "ERR"}: ${projRes.error.message}`,
    };
  }

  const teamIds = new Set(teams.map((t) => t.id));
  const rawProjects = (Array.isArray(projRes.data) ? projRes.data : []).filter((row) => {
    const r = row as Record<string, unknown>;
    return String(r.owner_id) === userId || (r.team_id ? teamIds.has(String(r.team_id)) : false);
  }) as Record<string, unknown>[];

  const projectIds = rawProjects.map((p) => String(p.id));
  const blueprintIds = Array.from(
    new Set(rawProjects.map((p) => p.blueprint_id).filter(Boolean).map(String))
  );

  const [tasksRes, bpRes, milesRes] = await Promise.all([
    projectIds.length > 0
      ? client.from("workspace_tasks").select("project_id, status, is_blocked, due_date, estimate_hours").in("project_id", projectIds)
      : Promise.resolve({ data: [], error: null }),
    blueprintIds.length > 0
      ? client.from("project_blueprints").select("id, revision").in("id", blueprintIds)
      : Promise.resolve({ data: [], error: null }),
    projectIds.length > 0
      ? client.from("workspace_milestones").select("project_id, title, due_date, is_completed, sort").in("project_id", projectIds).eq("is_completed", false).order("due_date", { ascending: true, nullsFirst: false }).order("sort", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
  ]);

  const countsMap = new Map<string, WorkspaceTaskCounts>();
  const overdueMap = new Map<string, number>();
  const todayStr = new Date().toISOString().slice(0, 10);
  if (Array.isArray(tasksRes.data)) {
    for (const row of tasksRes.data as Record<string, unknown>[]) {
      const pid = String(row.project_id);
      const cur = countsMap.get(pid) ?? emptyTaskCounts();
      cur.total += 1;
      const st = String(row.status ?? "todo");
      if (st === "done") cur.done += 1;
      else if (st === "in_progress") cur.inProgress += 1;
      else cur.todo += 1;
      if (Boolean(row.is_blocked) && st !== "done") cur.blocked += 1;
      if (st !== "done" && (row.estimate_hours === null || row.estimate_hours === undefined)) {
        cur.missingEstimateCount += 1;
      }
      if (st !== "done" && row.due_date && String(row.due_date).slice(0, 10) < todayStr) {
        overdueMap.set(pid, (overdueMap.get(pid) ?? 0) + 1);
      }
      countsMap.set(pid, cur);
    }
  }

  const nextMilestoneMap = new Map<string, { title: string; dueDate: string | null }>();
  if (Array.isArray(milesRes.data)) {
    for (const m of milesRes.data as Record<string, unknown>[]) {
      const pid = String(m.project_id);
      if (!nextMilestoneMap.has(pid)) {
        nextMilestoneMap.set(pid, {
          title: String(m.title ?? ""),
          dueDate: m.due_date ? String(m.due_date) : null,
        });
      }
    }
  }

  const bpRevMap = new Map<string, number>();
  if (Array.isArray(bpRes.data)) {
    for (const b of bpRes.data as Record<string, unknown>[]) {
      bpRevMap.set(String(b.id), Number(b.revision ?? 1));
    }
  }

  const teamById = new Map(teams.map((t) => [t.id, t]));
  const projects = rawProjects.map((p) => {
    const pid = String(p.id);
    const tid = p.team_id ? String(p.team_id) : null;
    const ownerId = String(p.owner_id);
    const team = tid ? teamById.get(tid) : null;
    const ownerFallback = profileMap.get(ownerId) ?? {
      userId: ownerId,
      fullName: ownerId === userId ? "You" : "Owner",
      username: "",
      avatarUrl: "",
      role: "owner",
    };
    const members = team ? team.members : [ownerFallback];
    const bid = p.blueprint_id ? String(p.blueprint_id) : null;
    return mapProjectRow(p, countsMap.get(pid) ?? emptyTaskCounts(), members, bid ? (bpRevMap.get(bid) ?? null) : null, {
      overdueCount: overdueMap.get(pid) ?? 0,
      nextMilestone: nextMilestoneMap.get(pid) ?? null,
    });
  });

  return { projects, teams, missingTables, loadStatus: "ok", errorDetails: null };
}

export async function loadWorkspaceHubData(userId: string, isAdmin = false): Promise<WorkspaceHubData> {
  const ctx = await getWorkspaceClient();
  if (!ctx) {
    return {
      status: "setup_missing",
      errorDetails: "Supabase environment variables are not configured.",
      projects: [],
      blueprints: [],
      teams: [],
      missingTables: ["supabase_env_not_configured"],
      setupHealth: emptySetupHealth(),
      isAdmin,
    };
  }

  const [{ projects, teams, missingTables, loadStatus, errorDetails }, bpList, setupHealth] = await Promise.all([
    loadAccessibleWorkspaceProjects(ctx.client, userId),
    loadBlueprintsForUser(userId),
    isAdmin ? probeWorkspaceSetupHealth(ctx.client) : Promise.resolve(emptySetupHealth()),
  ]);

  const activeByBp = new Map<string, string>();
  for (const proj of projects) {
    if (proj.status === "active" && proj.blueprintId) {
      activeByBp.set(`${proj.blueprintId}:${proj.blueprintRevision ?? ""}`, proj.id);
    }
  }

  const blueprints: ImportableBlueprintSummary[] = bpList.records.map((bp) => ({
    id: bp.id,
    projectName: bp.projectContext.projectName,
    domain: bp.projectContext.domain,
    revision: bp.revision,
    status: bp.status,
    teamSize: bp.projectContext.teamSize,
    developmentTime: bp.projectContext.developmentTime,
    roleLabels: bp.sections.team.members.map((m) => m.label),
    taskCount: bp.sections.roadmap.phases.reduce((acc, ph) => acc + ph.tasks.length, 0),
    phaseCount: bp.sections.roadmap.phases.length,
    existingActiveProjectId: activeByBp.get(`${bp.id}:${bp.revision}`) ?? null,
  }));

  const finalStatus = isAdmin && setupHealth.missingTables.length > 0 && loadStatus === "ok" ? "setup_missing" : loadStatus;
  return {
    status: finalStatus,
    errorDetails,
    projects,
    blueprints,
    teams,
    missingTables: isAdmin && setupHealth.missingTables.length > 0 ? setupHealth.missingTables : missingTables,
    setupHealth,
    isAdmin,
  };
}

export async function loadWorkspaceProjectDetail(
  userId: string,
  projectId: string
): Promise<WorkspaceProjectFullData | null> {
  const ctx = await getWorkspaceClient();
  if (!ctx) return null;

  const { projects, teams, missingTables } = await loadAccessibleWorkspaceProjects(ctx.client, userId);
  const project = projects.find((p) => p.id === projectId);
  if (!project) return null;

  const [tasksRes, subtasksRes, commentsRes, milesRes, docsRes, docVerRes, checkRes, actRes, subRes, judgRes, availRes] = await Promise.all([
    ctx.client.from("workspace_tasks").select("*").eq("project_id", projectId).order("position", { ascending: true }),
    ctx.client.from("task_subtasks").select("*").eq("project_id", projectId).order("position", { ascending: true }),
    ctx.client.from("task_comments").select("*").eq("project_id", projectId).order("created_at", { ascending: true }),
    ctx.client.from("workspace_milestones").select("*").eq("project_id", projectId).order("sort", { ascending: true }),
    ctx.client.from("documents").select("*").eq("project_id", projectId).order("updated_at", { ascending: false }),
    ctx.client.from("document_versions").select("*").eq("project_id", projectId).order("saved_at", { ascending: false }).limit(120),
    ctx.client.from("checkins").select("*").eq("project_id", projectId).order("created_at", { ascending: false }).limit(50),
    ctx.client.from("activity_events").select("*").eq("project_id", projectId).order("created_at", { ascending: false }).limit(60),
    ctx.client.from("submission_items").select("*").eq("project_id", projectId).order("sort", { ascending: true }),
    ctx.client.from("judging_criteria").select("*").eq("project_id", projectId),
    ctx.client.from("workspace_member_availability").select("*").eq("project_id", projectId),
  ]);

  const tasks = Array.isArray(tasksRes.data) ? (tasksRes.data as Record<string, unknown>[]).map(mapTaskRow) : [];
  const subtasks = Array.isArray(subtasksRes.data) ? (subtasksRes.data as Record<string, unknown>[]).map(mapSubtaskRow) : [];
  const comments = Array.isArray(commentsRes.data) ? (commentsRes.data as Record<string, unknown>[]).map(mapCommentRow) : [];
  const milestones = Array.isArray(milesRes.data) ? (milesRes.data as Record<string, unknown>[]).map(mapMilestoneRow) : [];
  const documents = Array.isArray(docsRes.data) ? (docsRes.data as Record<string, unknown>[]).map(mapDocumentRow) : [];
  const documentVersions = Array.isArray(docVerRes.data) ? (docVerRes.data as Record<string, unknown>[]).map(mapDocumentVersionRow) : [];
  const checkins = Array.isArray(checkRes.data) ? (checkRes.data as Record<string, unknown>[]).map(mapCheckinRow) : [];
  const activities = Array.isArray(actRes.data) ? (actRes.data as Record<string, unknown>[]).map(mapActivityRow) : [];
  const submissionItems = Array.isArray(subRes.data) ? (subRes.data as Record<string, unknown>[]).map(mapSubmissionItemRow) : [];
  const judgingCriteria = Array.isArray(judgRes.data) ? (judgRes.data as Record<string, unknown>[]).map(mapJudgingRow) : [];
  const memberAvailability = Array.isArray(availRes.data)
    ? (availRes.data as Record<string, unknown>[]).map((r) => ({
        projectId: String(r.project_id),
        userId: String(r.user_id),
        hoursAvailable: Number(r.hours_available ?? 0),
        projectFocus: String(r.project_focus ?? ""),
        updatedAt: String(r.updated_at ?? ""),
      }))
    : [];

  const activeIds = new Set(project.members.map((m) => m.userId));
  const historicalIds = Array.from(
    new Set(
      [
        ...activities.map((a) => a.actorId),
        ...checkins.map((c) => c.userId),
        ...comments.map((c) => c.authorId),
        ...tasks.map((t) => t.createdBy),
        ...documentVersions.map((v) => v.savedBy),
      ].filter((id) => id && !activeIds.has(id))
    )
  );
  let formerMembers: WorkspaceMember[] = [];
  if (historicalIds.length > 0) {
    const { data: fp } = await ctx.client
      .from("user_profiles")
      .select("user_id, full_name, username, avatar_url")
      .in("user_id", historicalIds);
    const byId = new Map<string, Record<string, unknown>>();
    if (Array.isArray(fp)) {
      for (const r of fp as Record<string, unknown>[]) byId.set(String(r.user_id), r);
    }
    formerMembers = historicalIds.map((id) => {
      const p = byId.get(id);
      return {
        userId: id,
        fullName: p ? String(p.full_name || p.username || "Former member") : "Former member",
        username: p ? String(p.username ?? "") : "",
        avatarUrl: p ? String(p.avatar_url ?? "") : "",
        role: "former",
      };
    });
  }

  const meMember = project.members.find((m) => m.userId === userId);
  const canEdit = project.ownerId === userId || (meMember?.role.toLowerCase() ?? "member") !== "viewer";

  const [bpLoaded, valLoaded] = await Promise.all([
    project.blueprintId ? loadBlueprintById(project.ownerId, project.blueprintId) : Promise.resolve(null),
    project.validationId ? loadValidationById(project.ownerId, project.validationId) : Promise.resolve(null),
  ]);

  const blueprintStack = bpLoaded?.record ? bpLoaded.record.sections.stack.map((s) => s.name) : [];
  const blueprintDocsBySection = bpLoaded?.record ? extractBlueprintDocMap(bpLoaded.record).bySection : {};
  const blueprintDiff =
    bpLoaded?.record ? computeBlueprintTaskDiff(tasks, bpLoaded.record, project.blueprintRevision) : null;

  const validatorRisks =
    valLoaded?.record?.report.risks.slice(0, 5).map((r) => ({ title: r.title, mitigation: r.mitigation })) ?? [];

  return {
    project,
    projects,
    teams,
    members: project.members,
    formerMembers,
    canEdit,
    tasks,
    subtasks,
    comments,
    milestones,
    documents,
    documentVersions,
    checkins,
    activities,
    submissionItems,
    judgingCriteria,
    memberAvailability,
    blueprintStack,
    blueprintDocsBySection,
    validatorRisks,
    blueprintDiff,
    missingTables,
  };
}

export async function verifyWorkspaceMember(
  client: SupabaseClient,
  userId: string,
  projectId: string
): Promise<{ isMember: boolean; isOwner: boolean; canEdit: boolean }> {
  const { data: wp } = await client
    .from("workspace_projects")
    .select("id, owner_id, team_id")
    .eq("id", projectId)
    .maybeSingle();

  if (!wp) return { isMember: false, isOwner: false, canEdit: false };
  const ownerId = String((wp as { owner_id: string }).owner_id);
  const teamId = (wp as { team_id: string | null }).team_id;
  if (ownerId === userId) return { isMember: true, isOwner: true, canEdit: true };
  if (!teamId) return { isMember: false, isOwner: false, canEdit: false };

  const [tmRes, tRes] = await Promise.all([
    client.from("team_members").select("user_id, role").eq("team_id", teamId).eq("user_id", userId).maybeSingle(),
    client.from("teams").select("owner_id").eq("id", teamId).eq("owner_id", userId).maybeSingle(),
  ]);

  const isTeamOwner = Boolean(tRes.data);
  const tmRole = tmRes.data ? String((tmRes.data as { role?: string }).role ?? "member").toLowerCase() : null;
  const isMember = Boolean(isTeamOwner || tmRes.data);
  const canEdit = Boolean(isTeamOwner || (tmRes.data && tmRole !== "viewer"));
  return { isMember, isOwner: false, canEdit };
}
