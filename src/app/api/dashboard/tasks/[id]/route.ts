import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import type { TaskStatus } from "@/lib/dashboard/types";

interface TaskPatchBody {
  status?: unknown;
}

const VALID_STATUSES: readonly TaskStatus[] = ["todo", "in_progress", "completed"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: TaskPatchBody;
  try {
    body = (await request.json()) as TaskPatchBody;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const nextStatus = typeof body.status === "string" ? (body.status as TaskStatus) : null;
  if (!nextStatus || !VALID_STATUSES.includes(nextStatus)) {
    return NextResponse.json(
      { data: null, error: "Status must be todo, in_progress, or completed." },
      { status: 400 }
    );
  }

  const { data: env, error: envError } = resolveEnv();
  if (envError || !env) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const client = process.env.SUPABASE_SECRET_KEY?.trim()
    ? createAdminClient()
    : createContextClient();

  const { data: task, error: fetchError } = await client
    .from("tasks")
    .select("id, assignee_id")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json(
      { data: null, error: "Unable to verify task permissions." },
      { status: 500 }
    );
  }

  if (!task) {
    return NextResponse.json({ data: null, error: "Task not found." }, { status: 404 });
  }

  if (String(task.assignee_id) !== user.id) {
    return NextResponse.json(
      { data: null, error: "You do not have permission to update this task." },
      { status: 403 }
    );
  }

  const { data: updated, error: updateError } = await client
    .from("tasks")
    .update({ status: nextStatus })
    .eq("id", id)
    .select("id, status")
    .single();

  if (updateError || !updated) {
    return NextResponse.json({ data: null, error: "Failed to update task status." }, { status: 500 });
  }

  return NextResponse.json({ data: { task: updated }, error: null }, { status: 200 });
}
