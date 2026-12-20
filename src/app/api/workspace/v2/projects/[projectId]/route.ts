import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  getWorkspaceClient,
  loadWorkspaceProjectDetail,
  verifyWorkspaceMember,
} from "@/lib/workspace/foundation-server";

const PatchProjectSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  hackathonName: z.string().trim().max(120).nullable().optional(),
  submissionDeadline: z.string().datetime({ offset: true }).nullable().optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  status: z.enum(["active", "submitted", "archived"]).optional(),
  teamId: z.string().uuid().nullable().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const { projectId } = await context.params;
  const detail = await loadWorkspaceProjectDetail(user.id, projectId);
  if (!detail) {
    return NextResponse.json({ data: null, error: "Project not found or access denied." }, { status: 404 });
  }
  return NextResponse.json({ data: detail, error: null }, { status: 200 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const { projectId } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = PatchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { data: null, error: parsed.error.issues[0]?.message ?? "Invalid settings payload." },
      { status: 400 }
    );
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, projectId);
  if (!perm.isMember) {
    return NextResponse.json({ data: null, error: "Not authorized for this project." }, { status: 403 });
  }
  if (!perm.isOwner) {
    return NextResponse.json(
      { data: null, error: "Only the project owner can change settings, deadline, archive, or delete." },
      { status: 403 }
    );
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.hackathonName !== undefined) updates.hackathon_name = parsed.data.hackathonName;
  if (parsed.data.submissionDeadline !== undefined) updates.submission_deadline = parsed.data.submissionDeadline;
  if (parsed.data.timezone !== undefined) updates.timezone = parsed.data.timezone;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.teamId !== undefined) updates.team_id = parsed.data.teamId;

  const { data: updated, error } = await ctx.client
    .from("workspace_projects")
    .update(updates)
    .eq("id", projectId)
    .select("*")
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json({ data: null, error: error?.message ?? "Failed to update project settings." }, { status: 500 });
  }

  await ctx.client.from("activity_events").insert({
    project_id: projectId,
    actor_id: user.id,
    type: "settings_updated",
    entity_type: "workspace_project",
    entity_id: projectId,
    summary: "Updated project settings and hackathon schedule.",
  });

  return NextResponse.json({ data: { project: updated }, error: null }, { status: 200 });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const { projectId } = await context.params;
  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, projectId);
  if (!perm.isOwner) {
    return NextResponse.json({ data: null, error: "Only the project owner can delete this project." }, { status: 403 });
  }

  const { error } = await ctx.client.from("workspace_projects").delete().eq("id", projectId);
  if (error) {
    return NextResponse.json({ data: null, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ data: { deleted: true }, error: null }, { status: 200 });
}
