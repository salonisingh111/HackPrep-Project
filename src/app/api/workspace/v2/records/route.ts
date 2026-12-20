import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapCheckinRow, mapDocumentRow, mapMilestoneRow, mapSubmissionItemRow } from "@/lib/workspace/mappers";

const RecordActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("toggle_milestone"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    isCompleted: z.boolean(),
  }),
  z.object({
    action: z.literal("create_milestone"),
    projectId: z.string().uuid(),
    title: z.string().trim().min(2).max(160),
    dueDate: z.string().nullable().optional(),
    phase: z.string().max(120).nullable().optional(),
  }),
  z.object({
    action: z.literal("update_milestone"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    title: z.string().trim().min(2).max(160).optional(),
    dueDate: z.string().nullable().optional(),
    phase: z.string().max(120).nullable().optional(),
    sort: z.number().int().optional(),
    isCompleted: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("delete_milestone"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
  }),
  z.object({
    action: z.literal("save_document"),
    projectId: z.string().uuid(),
    id: z.string().uuid().optional(),
    kind: z.enum(["problem", "solution", "features", "architecture", "team_responsibilities", "decision_log", "custom"]).optional(),
    title: z.string().trim().min(1).max(160).optional(),
    content: z.string().max(25000),
  }),
  z.object({
    action: z.literal("create_checkin"),
    projectId: z.string().uuid(),
    did: z.string().trim().min(2).max(600),
    next: z.string().trim().min(2).max(600),
    blockers: z.string().trim().max(400).nullable().optional(),
  }),
  z.object({
    action: z.literal("update_submission_item"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    status: z.enum(["open", "ready"]),
    link: z.string().trim().max(500).nullable().optional(),
    ownerId: z.string().nullable().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = RecordActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized for this project." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const d = parsed.data;

  if (d.action === "toggle_milestone") {
    const { data, error } = await ctx.client
      .from("workspace_milestones")
      .update({ is_completed: d.isCompleted })
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
    return NextResponse.json({ data: { milestone: mapMilestoneRow(data as Record<string, unknown>) }, error: null });
  }

  if (d.action === "create_milestone") {
    const { data, error } = await ctx.client
      .from("workspace_milestones")
      .insert({ project_id: d.projectId, title: d.title, due_date: d.dueDate ?? null, phase: d.phase ?? null })
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
    await ctx.client.from("activity_events").insert({
      project_id: d.projectId, actor_id: user.id, type: "milestone_created", entity_type: "workspace_milestone",
      entity_id: String((data as { id: string }).id), summary: `Added milestone "${d.title}"`,
    });
    return NextResponse.json({ data: { milestone: mapMilestoneRow(data as Record<string, unknown>) }, error: null }, { status: 201 });
  }

  if (d.action === "update_milestone") {
    const updates: Record<string, unknown> = {};
    if (d.title !== undefined) updates.title = d.title;
    if (d.dueDate !== undefined) updates.due_date = d.dueDate;
    if (d.phase !== undefined) updates.phase = d.phase;
    if (d.sort !== undefined) updates.sort = d.sort;
    if (d.isCompleted !== undefined) updates.is_completed = d.isCompleted;
    const { data, error } = await ctx.client
      .from("workspace_milestones")
      .update(updates)
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Update failed." }, { status: 500 });
    const mapped = mapMilestoneRow(data as Record<string, unknown>);
    await ctx.client.from("activity_events").insert({
      project_id: d.projectId, actor_id: user.id, type: "milestone_updated", entity_type: "workspace_milestone",
      entity_id: mapped.id, summary: `Updated milestone "${mapped.title}"`,
    });
    return NextResponse.json({ data: { milestone: mapped }, error: null });
  }

  if (d.action === "delete_milestone") {
    const { error } = await ctx.client.from("workspace_milestones").delete().eq("id", d.id).eq("project_id", d.projectId);
    if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    return NextResponse.json({ data: { deleted: true }, error: null });
  }

  if (d.action === "save_document") {
    const nowIso = new Date().toISOString();
    if (d.id) {
      const { data, error } = await ctx.client
        .from("documents")
        .update({ content: d.content, ...(d.title ? { title: d.title } : {}), updated_by: user.id, updated_at: nowIso })
        .eq("id", d.id)
        .eq("project_id", d.projectId)
        .select("*")
        .single();
      if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Save failed." }, { status: 500 });
      await ctx.client.from("document_versions").insert({ document_id: d.id, project_id: d.projectId, content: d.content, saved_by: user.id });
      return NextResponse.json({ data: { document: mapDocumentRow(data as Record<string, unknown>) }, error: null });
    }
    const { data, error } = await ctx.client
      .from("documents")
      .insert({ project_id: d.projectId, kind: d.kind ?? "custom", title: d.title ?? "Untitled Doc", content: d.content, updated_by: user.id, updated_at: nowIso })
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Create failed." }, { status: 500 });
    const docId = String((data as { id: string }).id);
    await ctx.client.from("document_versions").insert({ document_id: docId, project_id: d.projectId, content: d.content, saved_by: user.id });
    return NextResponse.json({ data: { document: mapDocumentRow(data as Record<string, unknown>) }, error: null }, { status: 201 });
  }

  if (d.action === "create_checkin") {
    const { data: proj } = await ctx.client
      .from("workspace_projects")
      .select("timezone")
      .eq("id", d.projectId)
      .maybeSingle();
    const tz = String((proj as { timezone?: string } | null)?.timezone || "UTC");
    let todayStr = new Date().toISOString().slice(0, 10);
    try {
      todayStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      }).format(new Date());
    } catch { /* fallback UTC */ }
    const nowIso = new Date().toISOString();
    const { data: existing } = await ctx.client
      .from("checkins")
      .select("id")
      .eq("project_id", d.projectId)
      .eq("user_id", user.id)
      .eq("checkin_date", todayStr)
      .maybeSingle();

    if (existing) {
      const { data, error } = await ctx.client
        .from("checkins")
        .update({ did: d.did, next: d.next, blockers: d.blockers ?? null, updated_at: nowIso })
        .eq("id", (existing as { id: string }).id)
        .select("*")
        .single();
      if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
      return NextResponse.json({ data: { checkin: mapCheckinRow(data as Record<string, unknown>), isEdited: true }, error: null }, { status: 200 });
    }

    const { data, error } = await ctx.client
      .from("checkins")
      .insert({ project_id: d.projectId, user_id: user.id, checkin_date: todayStr, did: d.did, next: d.next, blockers: d.blockers ?? null })
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
    await ctx.client.from("activity_events").insert({
      project_id: d.projectId, actor_id: user.id, type: "checkin_posted", entity_type: "checkin", entity_id: String((data as { id: string }).id), summary: `Check-in: ${d.did.slice(0, 70)}`,
    });
    return NextResponse.json({ data: { checkin: mapCheckinRow(data as Record<string, unknown>), isEdited: false }, error: null }, { status: 201 });
  }

  const { data, error } = await ctx.client
    .from("submission_items")
    .update({ status: d.status, ...(d.link !== undefined ? { link: d.link } : {}), ...(d.ownerId !== undefined ? { owner_id: d.ownerId } : {}) })
    .eq("id", d.id)
    .eq("project_id", d.projectId)
    .select("*")
    .single();
  if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed." }, { status: 500 });
  const mappedSub = mapSubmissionItemRow(data as Record<string, unknown>);
  if (d.status === "ready") {
    await ctx.client.from("activity_events").insert({
      project_id: d.projectId,
      actor_id: user.id,
      type: "submission_completed",
      entity_type: "submission_item",
      entity_id: mappedSub.id,
      summary: `Completed checklist item "${mappedSub.title}"`,
    });
  }
  return NextResponse.json({ data: { submissionItem: mappedSub }, error: null });
}
