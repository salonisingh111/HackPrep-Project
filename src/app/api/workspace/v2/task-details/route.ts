import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled } from "@/lib/notifications/server";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapActivityRow, mapCommentRow, mapSubtaskRow } from "@/lib/workspace/mappers";

const TaskDetailActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_subtask"),
    projectId: z.string().uuid(),
    taskId: z.string().uuid(),
    title: z.string().trim().min(1).max(200),
    position: z.number(),
  }),
  z.object({
    action: z.literal("toggle_subtask"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    done: z.boolean(),
  }),
  z.object({
    action: z.literal("reorder_subtask"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    position: z.number(),
  }),
  z.object({
    action: z.literal("delete_subtask"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
  }),
  z.object({
    action: z.literal("add_comment"),
    projectId: z.string().uuid(),
    taskId: z.string().uuid(),
    taskTitle: z.string().max(200).optional().default("Task"),
    body: z.string().trim().min(1, "Comment cannot be empty.").max(2000),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = TaskDetailActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const d = parsed.data;

  if (d.action === "add_subtask") {
    const { data, error } = await ctx.client
      .from("task_subtasks")
      .insert({ project_id: d.projectId, task_id: d.taskId, title: d.title, position: d.position })
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
    return NextResponse.json({ data: { subtask: mapSubtaskRow(data as Record<string, unknown>) }, error: null }, { status: 201 });
  }

  if (d.action === "toggle_subtask") {
    const { data, error } = await ctx.client
      .from("task_subtasks")
      .update({ done: d.done })
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
    return NextResponse.json({ data: { subtask: mapSubtaskRow(data as Record<string, unknown>) }, error: null });
  }

  if (d.action === "reorder_subtask") {
    const { data, error } = await ctx.client
      .from("task_subtasks")
      .update({ position: d.position })
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
    return NextResponse.json({ data: { subtask: mapSubtaskRow(data as Record<string, unknown>) }, error: null });
  }

  if (d.action === "delete_subtask") {
    const { error } = await ctx.client.from("task_subtasks").delete().eq("id", d.id).eq("project_id", d.projectId);
    if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    return NextResponse.json({ data: { deleted: true }, error: null });
  }

  const { data: commentRow, error } = await ctx.client
    .from("task_comments")
    .insert({ project_id: d.projectId, task_id: d.taskId, author_id: user.id, body: d.body })
    .select("*")
    .single();
  if (error || !commentRow) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });

  const { data: actRow } = await ctx.client
    .from("activity_events")
    .insert({
      project_id: d.projectId,
      actor_id: user.id,
      type: "task_commented",
      entity_type: "workspace_task",
      entity_id: d.taskId,
      summary: `Commented on "${d.taskTitle}"`,
    })
    .select("*")
    .single();

  const comment = mapCommentRow(commentRow as Record<string, unknown>);

  // Notify any mentioned (@name / @username) project teammates
  const mentionTokens = Array.from(d.body.matchAll(/(?:^|\s)@([a-zA-Z0-9._-]{2,40})/g)).map((m) => m[1].toLowerCase());
  const lowerBody = d.body.toLowerCase();
  if (mentionTokens.length > 0 || lowerBody.includes("@")) {
    const { data: wp } = await ctx.client
      .from("workspace_projects")
      .select("owner_id, team_id")
      .eq("id", d.projectId)
      .maybeSingle();
    const memberIds = new Set<string>();
    if (wp) {
      memberIds.add(String((wp as { owner_id: string }).owner_id));
      const tid = (wp as { team_id: string | null }).team_id;
      if (tid) {
        const [{ data: tmRows }, { data: tRow }] = await Promise.all([
          ctx.client.from("team_members").select("user_id").eq("team_id", tid),
          ctx.client.from("teams").select("owner_id").eq("id", tid).maybeSingle(),
        ]);
        if (tRow) memberIds.add(String((tRow as { owner_id: string }).owner_id));
        if (Array.isArray(tmRows)) {
          for (const r of tmRows as { user_id: string }[]) memberIds.add(String(r.user_id));
        }
      }
    }
    memberIds.delete(user.id);
    if (memberIds.size > 0) {
      const { data: profs } = await ctx.client
        .from("user_profiles")
        .select("user_id, full_name, username")
        .in("user_id", Array.from(memberIds));
      const actorName = user.fullName || user.email.split("@")[0] || "Teammate";
      for (const p of (Array.isArray(profs) ? profs : []) as { user_id: string; full_name?: string; username?: string }[]) {
        const full = String(p.full_name ?? "").trim().toLowerCase();
        const uname = String(p.username ?? "").trim().toLowerCase();
        const first = full.split(/\s+/)[0] ?? "";
        const isMentioned =
          (uname && (mentionTokens.includes(uname) || lowerBody.includes(`@${uname}`))) ||
          (first.length >= 2 && (mentionTokens.includes(first) || lowerBody.includes(`@${first}`))) ||
          (full.length >= 2 && lowerBody.includes(`@${full}`));
        if (isMentioned) {
          await createNotificationIfEnabled(ctx.client, {
            recipientUserId: String(p.user_id),
            actorUserId: user.id,
            type: "project_update",
            title: `${actorName} mentioned you`,
            message: `On "${d.taskTitle}": ${d.body.slice(0, 140)}`,
            href: `/workspace/${encodeURIComponent(d.projectId)}/board?task=${encodeURIComponent(d.taskId)}`,
            relatedEntityType: "workspace_task",
            relatedEntityId: d.taskId,
            dedupeKey: `mention:${comment.id}:${p.user_id}`,
          });
        }
      }
    }
  }

  return NextResponse.json(
    {
      data: {
        comment,
        activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null,
      },
      error: null,
    },
    { status: 201 }
  );
}
