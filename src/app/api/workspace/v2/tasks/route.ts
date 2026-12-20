import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapActivityRow, mapTaskRow } from "@/lib/workspace/mappers";

const CreateTaskSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().trim().min(1, "Task title is required.").max(200),
  description: z.string().max(4000).optional().default(""),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  assigneeId: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  estimateHours: z.number().min(0).max(500).nullable().optional(),
  labels: z.array(z.string().trim().min(1).max(32)).max(12).optional().default([]),
  position: z.number().optional(),
  phase: z.string().max(120).nullable().optional(),
});

const PatchTaskSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(4000).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  assigneeId: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  estimateHours: z.number().min(0).max(500).nullable().optional(),
  labels: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
  isBlocked: z.boolean().optional(),
  blockedReason: z.string().max(400).nullable().optional(),
  position: z.number().optional(),
  phase: z.string().max(120).nullable().optional(),
});

async function isValidAssigneeForProject(
  client: NonNullable<Awaited<ReturnType<typeof getWorkspaceClient>>>["client"],
  projectId: string,
  assigneeId: string
): Promise<boolean> {
  const perm = await verifyWorkspaceMember(client, assigneeId, projectId);
  return perm.isMember;
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = CreateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid task." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const assigneeId = parsed.data.assigneeId?.trim() || null;
  if (assigneeId && !(await isValidAssigneeForProject(ctx.client, parsed.data.projectId, assigneeId))) {
    return NextResponse.json({ data: null, error: "Assignee must be a current Team Hub member." }, { status: 400 });
  }

  let position = parsed.data.position;
  if (position === undefined) {
    const { data: last } = await ctx.client
      .from("workspace_tasks")
      .select("position")
      .eq("project_id", parsed.data.projectId)
      .eq("status", parsed.data.status)
      .order("position", { ascending: false })
      .limit(1);
    const maxPos = Array.isArray(last) && last[0] ? Number((last[0] as { position?: number }).position ?? 0) : 0;
    position = maxPos + 1000;
  }

  const completedAt = parsed.data.status === "done" ? new Date().toISOString() : null;
  const { data: row, error } = await ctx.client
    .from("workspace_tasks")
    .insert({
      project_id: parsed.data.projectId,
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      priority: parsed.data.priority,
      assignee_id: assigneeId,
      due_date: parsed.data.dueDate ?? null,
      estimate_hours: parsed.data.estimateHours ?? null,
      labels: parsed.data.labels,
      position,
      phase: parsed.data.phase ?? null,
      source: "manual",
      created_by: user.id,
      updated_by: user.id,
      completed_at: completedAt,
    })
    .select("*")
    .single();

  if (error || !row) {
    return NextResponse.json({ data: null, error: error?.message ?? "Failed to create task." }, { status: 500 });
  }

  const mapped = mapTaskRow(row as Record<string, unknown>);
  const { data: actRow } = await ctx.client
    .from("activity_events")
    .insert({
      project_id: parsed.data.projectId,
      actor_id: user.id,
      type: "task_created",
      entity_type: "workspace_task",
      entity_id: mapped.id,
      summary: `Created task "${mapped.title}"`,
    })
    .select("*")
    .single();

  return NextResponse.json(
    { data: { task: mapped, activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null }, error: null },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = PatchTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid task update." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const { data: prevRow } = await ctx.client
    .from("workspace_tasks")
    .select("*")
    .eq("id", parsed.data.id)
    .eq("project_id", parsed.data.projectId)
    .maybeSingle();

  if (!prevRow) return NextResponse.json({ data: null, error: "Task not found." }, { status: 404 });
  const prev = mapTaskRow(prevRow as Record<string, unknown>);

  const nextBlocked = parsed.data.isBlocked ?? prev.isBlocked;
  const nextBlockedReason =
    parsed.data.blockedReason !== undefined ? parsed.data.blockedReason : prev.blockedReason;
  if (nextBlocked && (!nextBlockedReason || !nextBlockedReason.trim())) {
    return NextResponse.json({ data: null, error: "A blocked reason is required when marking a task blocked." }, { status: 400 });
  }

  if (parsed.data.assigneeId) {
    if (!(await isValidAssigneeForProject(ctx.client, parsed.data.projectId, parsed.data.assigneeId))) {
      return NextResponse.json({ data: null, error: "Assignee must be a current Team Hub member." }, { status: 400 });
    }
  }

  const nowIso = new Date().toISOString();
  const updates: Record<string, unknown> = { updated_at: nowIso, updated_by: user.id };
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.priority !== undefined) updates.priority = parsed.data.priority;
  if (parsed.data.assigneeId !== undefined) updates.assignee_id = parsed.data.assigneeId;
  if (parsed.data.dueDate !== undefined) updates.due_date = parsed.data.dueDate;
  if (parsed.data.estimateHours !== undefined) updates.estimate_hours = parsed.data.estimateHours;
  if (parsed.data.labels !== undefined) updates.labels = parsed.data.labels;
  if (parsed.data.position !== undefined) updates.position = parsed.data.position;
  if (parsed.data.phase !== undefined) updates.phase = parsed.data.phase;
  if (parsed.data.isBlocked !== undefined) {
    updates.is_blocked = parsed.data.isBlocked;
    updates.blocked_reason = parsed.data.isBlocked ? (nextBlockedReason ?? "").trim() : null;
  } else if (parsed.data.blockedReason !== undefined) {
    updates.blocked_reason = parsed.data.blockedReason;
  }
  if (parsed.data.status !== undefined) {
    updates.status = parsed.data.status;
    updates.completed_at = parsed.data.status === "done" ? (prev.completedAt ?? nowIso) : null;
  }

  const { data: row, error } = await ctx.client
    .from("workspace_tasks")
    .update(updates)
    .eq("id", parsed.data.id)
    .eq("project_id", parsed.data.projectId)
    .select("*")
    .maybeSingle();

  if (error || !row) {
    return NextResponse.json({ data: null, error: error?.message ?? "Task update failed." }, { status: 500 });
  }

  const mapped = mapTaskRow(row as Record<string, unknown>);
  let actType = "task_updated";
  let summary = `Updated "${mapped.title}"`;
  if (parsed.data.status !== undefined && parsed.data.status !== prev.status) {
    if (parsed.data.status === "done") {
      actType = "task_completed";
      summary = `Completed "${mapped.title}"`;
    } else {
      actType = "task_moved";
      summary = `Moved "${mapped.title}" to ${mapped.status === "in_progress" ? "In Progress" : "To Do"}`;
    }
  } else if (parsed.data.isBlocked !== undefined && parsed.data.isBlocked !== prev.isBlocked) {
    actType = "task_blocked";
    summary = mapped.isBlocked ? `Blocked "${mapped.title}": ${mapped.blockedReason}` : `Unblocked "${mapped.title}"`;
  } else if (parsed.data.assigneeId !== undefined && parsed.data.assigneeId !== prev.assigneeId) {
    actType = "task_assigned";
    summary = mapped.assigneeId ? `Reassigned "${mapped.title}"` : `Unassigned "${mapped.title}"`;
  }

  const { data: actRow } = await ctx.client
    .from("activity_events")
    .insert({
      project_id: parsed.data.projectId,
      actor_id: user.id,
      type: actType,
      entity_type: "workspace_task",
      entity_id: mapped.id,
      summary,
    })
    .select("*")
    .single();

  return NextResponse.json(
    { data: { task: mapped, activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null }, error: null },
    { status: 200 }
  );
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id") ?? "";
  const projectId = req.nextUrl.searchParams.get("projectId") ?? "";
  if (!id || !projectId) return NextResponse.json({ data: null, error: "id and projectId are required." }, { status: 400 });

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const { error } = await ctx.client.from("workspace_tasks").delete().eq("id", id).eq("project_id", projectId);
  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 });

  return NextResponse.json({ data: { deleted: true }, error: null }, { status: 200 });
}
