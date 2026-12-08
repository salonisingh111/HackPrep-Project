import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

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
  const priority = body.priority === "low" || body.priority === "high" ? body.priority : "medium";
  const assigneeId = typeof body.assigneeId === "string" && body.assigneeId.trim() ? body.assigneeId.trim() : user.id;
  const dueAt = typeof body.dueAt === "string" && body.dueAt.trim() ? body.dueAt.trim() : null;

  if (!workspaceId || !title) {
    return NextResponse.json({ data: null, error: "Workspace ID and task title are required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: ws } = await client.from("workspaces").select("id, owner_id, name, project_id").eq("id", workspaceId).maybeSingle();
  if (!ws || String(ws.owner_id) !== user.id) {
    return NextResponse.json({ data: null, error: "Not authorized for this workspace." }, { status: 403 });
  }

  const { data: task, error } = await client
    .from("tasks")
    .insert({ workspace_id: workspaceId, assignee_id: assigneeId, title, status: "todo", priority, due_at: dueAt })
    .select("*")
    .single();

  if (error || !task) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json({ data: null, error: "Task table missing. Run migrations 0001–0006." }, { status: 503 });
    }
    return NextResponse.json({ data: null, error: "Failed to create task." }, { status: 500 });
  }

  if (assigneeId !== user.id) {
    await createNotificationIfEnabled(client, {
      recipientUserId: assigneeId,
      actorUserId: user.id,
      type: "task_assigned",
      title: "New Task Assigned",
      message: `${title} in ${String(ws.name)}`,
      href: ws.project_id ? `/project-workspace?projectId=${encodeURIComponent(String(ws.project_id))}` : "/project-workspace",
      relatedEntityType: "task",
      relatedEntityId: String(task.id),
      dedupeKey: `task_assigned:${String(task.id)}:${assigneeId}`,
    });
  }

  return NextResponse.json({ data: { task }, error: null }, { status: 201 });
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
  if (!id) return NextResponse.json({ data: null, error: "Task ID is required." }, { status: 400 });

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: existing } = await client
    .from("tasks")
    .select("id, workspace_id, title, assignee_id, status")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return NextResponse.json({ data: null, error: "Task not found." }, { status: 404 });

  const { data: ws } = await client.from("workspaces").select("id, owner_id, name, project_id").eq("id", existing.workspace_id).maybeSingle();
  if (!ws || (String(ws.owner_id) !== user.id && String(existing.assignee_id) !== user.id)) {
    return NextResponse.json({ data: null, error: "Not authorized to update task." }, { status: 403 });
  }

  const updates: Record<string, unknown> = {};
  if (body.status === "todo" || body.status === "in_progress" || body.status === "completed") updates.status = body.status;
  if (typeof body.assigneeId === "string" && body.assigneeId.trim()) updates.assignee_id = body.assigneeId.trim();

  const { error } = await client.from("tasks").update(updates).eq("id", id);
  if (error) return NextResponse.json({ data: null, error: "Failed to update task." }, { status: 500 });

  if (typeof updates.assignee_id === "string" && updates.assignee_id !== existing.assignee_id) {
    await createNotificationIfEnabled(client, {
      recipientUserId: updates.assignee_id,
      actorUserId: user.id,
      type: "task_reassigned",
      title: "Task Reassigned to You",
      message: `${String(existing.title)} in ${String(ws.name)}`,
      href: ws.project_id ? `/project-workspace?projectId=${encodeURIComponent(String(ws.project_id))}` : "/project-workspace",
      relatedEntityType: "task",
      relatedEntityId: id,
    });
  }

  return NextResponse.json({ data: { updated: true }, error: null }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) return NextResponse.json({ data: null, error: "Task ID is required." }, { status: 400 });

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: existing } = await client.from("tasks").select("id, workspace_id").eq("id", id).maybeSingle();
  if (!existing) return NextResponse.json({ data: null, error: "Task not found." }, { status: 404 });

  const { data: ws } = await client.from("workspaces").select("owner_id").eq("id", existing.workspace_id).maybeSingle();
  if (!ws || String(ws.owner_id) !== user.id) {
    return NextResponse.json({ data: null, error: "Only the workspace owner can delete tasks." }, { status: 403 });
  }

  await client.from("tasks").delete().eq("id", id);
  return NextResponse.json({ data: { deleted: true }, error: null }, { status: 200 });
}
