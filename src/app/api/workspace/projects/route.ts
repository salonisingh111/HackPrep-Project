import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled, getDbClient } from "@/lib/notifications/server";
import { ensureCentralProject } from "@/lib/projects/central";
import { isMissingSchemaRelation } from "@/lib/settings/server";

const DEFAULT_CHECKLIST = [
  { id: "repo", label: "Public repository & README ready", done: false },
  { id: "demo", label: "2-minute demo video recorded", done: false },
  { id: "pitch", label: "Architecture & pitch slides finalized", done: false },
];

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const ideaSummary = typeof body.ideaSummary === "string" ? body.ideaSummary.trim() : "";
  const teamId = typeof body.teamId === "string" && body.teamId.trim() ? body.teamId.trim() : null;
  const requestedProjectId =
    typeof body.projectId === "string" && /^[0-9a-f-]{36}$/i.test(body.projectId.trim())
      ? body.projectId.trim()
      : null;
  const savedIdeaId =
    typeof body.savedIdeaId === "string" && /^[0-9a-f-]{36}$/i.test(body.savedIdeaId.trim())
      ? body.savedIdeaId.trim()
      : null;
  if (title.length < 2) return NextResponse.json({ data: null, error: "Project title is required." }, { status: 400 });

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const central = await ensureCentralProject({
    userId: user.id,
    userEmail: user.email,
    userName: user.fullName,
    existingProjectId: requestedProjectId,
    savedIdeaId,
    title,
    ideaSummary,
    status: "Planning",
  });

  if (!central.projectId) {
    const isMissing = central.error?.toLowerCase().includes("not created") || central.error?.toLowerCase().includes("verify user_profiles");
    return NextResponse.json(
      {
        data: null,
        error: isMissing
          ? "Workspace tables missing. Run supabase/FULL_SETUP_SQL_EDITOR.sql in Supabase SQL Editor."
          : central.error ?? "Failed to create or load project.",
      },
      { status: isMissing ? 503 : 500 }
    );
  }

  const projectId = central.projectId;
  if (savedIdeaId) {
    await client
      .from("saved_ideas")
      .update({ project_id: projectId })
      .eq("id", savedIdeaId)
      .eq("user_id", user.id);
  }

  const { data: existingWs } = await client
    .from("workspaces")
    .select("id")
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existingWs?.id) {
    return NextResponse.json({ data: { projectId, workspaceId: String(existingWs.id) }, error: null }, { status: 200 });
  }

  const { data: ws, error: wsErr } = await client
    .from("workspaces")
    .insert({
      owner_id: user.id,
      project_id: projectId,
      team_id: teamId,
      name: `${title} Workspace`,
      documentation: ideaSummary.slice(0, 1500),
      submission_checklist: DEFAULT_CHECKLIST,
    })
    .select("id")
    .single();

  if (wsErr || !ws) {
    if (wsErr && isMissingSchemaRelation(wsErr.code, wsErr.message)) {
      return NextResponse.json(
        { data: null, error: "Workspace tables missing. Run supabase/FULL_SETUP_SQL_EDITOR.sql in Supabase SQL Editor." },
        { status: 503 }
      );
    }
    return NextResponse.json({ data: null, error: "Project created, but workspace setup failed." }, { status: 500 });
  }

  return NextResponse.json({ data: { projectId, workspaceId: ws.id }, error: null }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const projectId = typeof body.projectId === "string" ? body.projectId.trim() : "";
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId.trim() : "";
  if (!projectId || !workspaceId) {
    return NextResponse.json({ data: null, error: "Project ID and Workspace ID required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: project } = await client
    .from("projects")
    .select("id, title, owner_id, status")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!project) return NextResponse.json({ data: null, error: "Project not found." }, { status: 404 });

  if (typeof body.status === "string" && body.status !== project.status) {
    await client.from("projects").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", projectId);
    const { data: ws } = await client.from("workspaces").select("team_id").eq("id", workspaceId).maybeSingle();
    if (ws?.team_id) {
      const { data: members } = await client.from("team_members").select("user_id").eq("team_id", ws.team_id);
      if (Array.isArray(members)) {
        for (const m of members as { user_id: string }[]) {
          await createNotificationIfEnabled(client, {
            recipientUserId: String(m.user_id),
            actorUserId: user.id,
            type: "project_update",
            title: "Project Status Updated",
            message: `${String(project.title)} moved to ${body.status}.`,
            href: `/project-workspace?projectId=${encodeURIComponent(projectId)}`,
            relatedEntityType: "project",
            relatedEntityId: projectId,
          });
        }
      }
    }
  }

  const wsUpdates: Record<string, unknown> = {};
  if (typeof body.documentation === "string") wsUpdates.documentation = body.documentation;
  if (Array.isArray(body.submissionChecklist)) wsUpdates.submission_checklist = body.submissionChecklist;
  if (Object.keys(wsUpdates).length > 0) {
    await client.from("workspaces").update(wsUpdates).eq("id", workspaceId).eq("owner_id", user.id);
  }

  return NextResponse.json({ data: { saved: true }, error: null }, { status: 200 });
}
