import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";

const SyncBlueprintSchema = z.object({
  projectId: z.string().uuid(),
  newRevision: z.number().int().min(1),
  addedTasks: z
    .array(
      z.object({
        blueprintRef: z.string().min(1),
        title: z.string().min(1).max(200),
        phase: z.string().max(120).optional().default(""),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        dueDate: z.string().nullable().optional(),
      })
    )
    .default([]),
  updatedTasks: z
    .array(
      z.object({
        taskId: z.string().uuid(),
        title: z.string().min(1).max(200),
        phase: z.string().max(120).optional().default(""),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        dueDate: z.string().nullable().optional(),
      })
    )
    .default([]),
  removedTaskIds: z.array(z.string().uuid()).default([]),
});

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = SyncBlueprintSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: parsed.error.issues[0]?.message ?? "Invalid sync payload." },
      { status: 400 }
    );
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) {
    return NextResponse.json({ data: null, error: "Not authorized for this project." }, { status: 403 });
  }

  const { data, error } = await ctx.client.rpc("apply_blueprint_changes_to_workspace", {
    p_project_id: parsed.data.projectId,
    p_actor_id: user.id,
    p_new_revision: parsed.data.newRevision,
    p_added_tasks: parsed.data.addedTasks.map((t) => ({
      blueprint_ref: t.blueprintRef,
      title: t.title,
      phase: t.phase,
      priority: t.priority,
      due_date: t.dueDate ?? null,
    })),
    p_updated_tasks: parsed.data.updatedTasks.map((t) => ({
      task_id: t.taskId,
      title: t.title,
      phase: t.phase,
      priority: t.priority,
      due_date: t.dueDate ?? null,
    })),
    p_removed_task_ids: parsed.data.removedTaskIds,
  });

  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, error: null }, { status: 200 });
}
