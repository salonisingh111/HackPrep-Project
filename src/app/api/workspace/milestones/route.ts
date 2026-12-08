import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled, getDbClient } from "@/lib/notifications/server";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const targetDate = typeof body.targetDate === "string" && body.targetDate.trim() ? body.targetDate.trim() : null;
  if (!workspaceId || !title) {
    return NextResponse.json({ data: null, error: "Workspace ID and milestone title are required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: ws } = await client.from("workspaces").select("id, owner_id, team_id, project_id, name").eq("id", workspaceId).maybeSingle();
  if (!ws || String(ws.owner_id) !== user.id) {
    return NextResponse.json({ data: null, error: "Not authorized for this workspace." }, { status: 403 });
  }

  const { data: ms, error } = await client
    .from("milestones")
    .insert({ workspace_id: workspaceId, title, target_date: targetDate, is_completed: false })
    .select("*")
    .single();
  if (error || !ms) return NextResponse.json({ data: null, error: "Failed to add milestone." }, { status: 500 });

  if (ws.team_id) {
    const { data: members } = await client.from("team_members").select("user_id").eq("team_id", ws.team_id);
    if (Array.isArray(members)) {
      for (const m of members as { user_id: string }[]) {
        await createNotificationIfEnabled(client, {
          recipientUserId: String(m.user_id),
          actorUserId: user.id,
          type: "milestone",
          title: "New Project Milestone",
          message: `${title} added to ${String(ws.name)}.`,
          href: ws.project_id ? `/project-workspace?projectId=${encodeURIComponent(String(ws.project_id))}` : "/project-workspace",
          relatedEntityType: "milestone",
          relatedEntityId: String(ms.id),
          dedupeKey: `milestone:${String(ms.id)}`,
        });
      }
    }
  }

  return NextResponse.json({ data: { milestone: ms }, error: null }, { status: 201 });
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

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id || typeof body.isCompleted !== "boolean") {
    return NextResponse.json({ data: null, error: "Milestone ID and isCompleted required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: ms } = await client.from("milestones").select("id, workspace_id").eq("id", id).maybeSingle();
  if (!ms) return NextResponse.json({ data: null, error: "Milestone not found." }, { status: 404 });

  const { data: ws } = await client.from("workspaces").select("owner_id").eq("id", ms.workspace_id).maybeSingle();
  if (!ws || String(ws.owner_id) !== user.id) {
    return NextResponse.json({ data: null, error: "Only workspace owner can update milestones." }, { status: 403 });
  }

  await client.from("milestones").update({ is_completed: body.isCompleted }).eq("id", id);
  return NextResponse.json({ data: { updated: true }, error: null }, { status: 200 });
}
