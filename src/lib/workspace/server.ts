import "server-only";
import { getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export interface WorkspaceProjectItem {
  id: string;
  workspaceId: string;
  title: string;
  ideaSummary: string;
  status: string;
  teamId: string | null;
  savedIdeaId: string | null;
  sourceValidationId: string | null;
  sourceBlueprintId: string | null;
  documentation: string;
  submissionChecklist: { id: string; label: string; done: boolean }[];
}

export interface WorkspaceTaskItem {
  id: string;
  workspaceId: string;
  title: string;
  status: "todo" | "in_progress" | "completed";
  priority: "low" | "medium" | "high";
  assigneeId: string | null;
  assigneeName: string;
  phase: string;
  source: string;
  dueAt: string | null;
}

export interface WorkspaceMilestoneItem {
  id: string;
  workspaceId: string;
  title: string;
  isCompleted: boolean;
  targetDate: string | null;
}

export interface WorkspacePageData {
  projects: WorkspaceProjectItem[];
  activeProject: WorkspaceProjectItem | null;
  tasks: WorkspaceTaskItem[];
  milestones: WorkspaceMilestoneItem[];
  teamMembers: { userId: string; fullName: string }[];
  missingTables: string[];
}

export async function loadWorkspaceData(
  userId: string,
  requestedProjectId?: string
): Promise<WorkspacePageData> {
  const client = getDbClient();
  if (!client) {
    return { projects: [], activeProject: null, tasks: [], milestones: [], teamMembers: [], missingTables: ["supabase_env_not_configured"] };
  }

  const missingTables: string[] = [];
  const [projRes, wsRes, memberRes, profRes] = await Promise.all([
    client.from("projects").select("*").eq("owner_id", userId).order("updated_at", { ascending: false }),
    client.from("workspaces").select("*"),
    client.from("team_members").select("team_id, user_id"),
    client.from("user_profiles").select("user_id, full_name, username"),
  ]);

  if (projRes.error && isMissingSchemaRelation(projRes.error.code, projRes.error.message)) missingTables.push("projects");
  if (wsRes.error && isMissingSchemaRelation(wsRes.error.code, wsRes.error.message)) missingTables.push("workspaces");
  if (profRes.error && isMissingSchemaRelation(profRes.error.code, profRes.error.message)) missingTables.push("user_profiles");

  const nameMap = new Map<string, string>();
  if (Array.isArray(profRes.data)) {
    for (const p of profRes.data as Record<string, unknown>[]) {
      nameMap.set(String(p.user_id), String(p.full_name || p.username || "Builder"));
    }
  }

  const workspaces = Array.isArray(wsRes.data) ? (wsRes.data as Record<string, unknown>[]) : [];
  const wsByProject = new Map(workspaces.filter((w) => w.project_id).map((w) => [String(w.project_id), w]));

  const projects: WorkspaceProjectItem[] = (Array.isArray(projRes.data) ? (projRes.data as Record<string, unknown>[]) : []).map((p) => {
    const ws = wsByProject.get(String(p.id));
    const checklistRaw = Array.isArray(ws?.submission_checklist) ? ws.submission_checklist : [];
    return {
      id: String(p.id),
      workspaceId: ws ? String(ws.id) : "",
      title: String(p.title ?? ""),
      ideaSummary: String(p.idea_summary ?? ""),
      status: String(p.status ?? "Planning"),
      teamId: ws?.team_id ? String(ws.team_id) : null,
      savedIdeaId: p.saved_idea_id ? String(p.saved_idea_id) : null,
      sourceValidationId: p.source_validation_id ? String(p.source_validation_id) : null,
      sourceBlueprintId: p.source_blueprint_id ? String(p.source_blueprint_id) : (ws?.source_blueprint_id ? String(ws.source_blueprint_id) : null),
      documentation: String(ws?.documentation ?? ""),
      submissionChecklist: checklistRaw.map((c: unknown, idx: number) => {
        const rec = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
        return { id: String(rec.id ?? idx), label: String(rec.label ?? ""), done: Boolean(rec.done) };
      }),
    };
  });

  const activeProject =
    (requestedProjectId ? projects.find((p) => p.id === requestedProjectId) : undefined) ?? projects[0] ?? null;

  let tasks: WorkspaceTaskItem[] = [];
  let milestones: WorkspaceMilestoneItem[] = [];
  const teamMembers: { userId: string; fullName: string }[] = [{ userId, fullName: nameMap.get(userId) ?? "You" }];

  if (activeProject?.workspaceId) {
    const [tRes, mRes] = await Promise.all([
      client.from("tasks").select("*").eq("workspace_id", activeProject.workspaceId).order("created_at", { ascending: false }),
      client.from("milestones").select("*").eq("workspace_id", activeProject.workspaceId).order("created_at", { ascending: true }),
    ]);

    if (Array.isArray(tRes.data)) {
      tasks = (tRes.data as Record<string, unknown>[]).map((t) => {
        const aid = t.assignee_id ? String(t.assignee_id) : null;
        return {
          id: String(t.id),
          workspaceId: String(t.workspace_id),
          title: String(t.title ?? ""),
          status: (t.status as WorkspaceTaskItem["status"]) ?? "todo",
          priority: (t.priority as WorkspaceTaskItem["priority"]) ?? "medium",
          assigneeId: aid,
          assigneeName: t.assignee_label ? String(t.assignee_label) : (aid ? (nameMap.get(aid) ?? "Member") : "Unassigned"),
          phase: t.phase ? String(t.phase) : "",
          source: t.source ? String(t.source) : "manual",
          dueAt: t.due_at ? String(t.due_at) : null,
        };
      });
    }

    if (Array.isArray(mRes.data)) {
      milestones = (mRes.data as Record<string, unknown>[]).map((m) => ({
        id: String(m.id),
        workspaceId: String(m.workspace_id),
        title: String(m.title ?? ""),
        isCompleted: Boolean(m.is_completed),
        targetDate: m.target_date ? String(m.target_date) : null,
      }));
    }

    if (activeProject.teamId && Array.isArray(memberRes.data)) {
      for (const m of memberRes.data as Record<string, unknown>[]) {
        if (String(m.team_id) === activeProject.teamId) {
          const uid = String(m.user_id);
          if (!teamMembers.some((x) => x.userId === uid)) {
            teamMembers.push({ userId: uid, fullName: nameMap.get(uid) ?? "Teammate" });
          }
        }
      }
    }
  }

  return { projects, activeProject, tasks, milestones, teamMembers, missingTables };
}
