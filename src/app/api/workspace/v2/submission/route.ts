import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapActivityRow, mapJudgingRow, mapSubmissionItemRow } from "@/lib/workspace/mappers";

const SubmissionActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_item"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    status: z.enum(["open", "ready"]).optional(),
    link: z.string().trim().max(500).nullable().optional(),
    note: z.string().trim().max(500).optional(),
    ownerId: z.string().nullable().optional(),
    required: z.boolean().optional(),
    title: z.string().trim().min(1).max(160).optional(),
    linkedDocId: z.string().uuid().nullable().optional(),
  }),
  z.object({
    action: z.literal("create_item"),
    projectId: z.string().uuid(),
    groupName: z.enum(["Code and demo", "Documents", "Pitch", "Team and rules"]),
    title: z.string().trim().min(2).max(160),
    required: z.boolean().default(true),
    requiresLink: z.boolean().default(false),
  }),
  z.object({
    action: z.literal("delete_item"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
  }),
  z.object({
    action: z.literal("reorder_items"),
    projectId: z.string().uuid(),
    orderedIds: z.array(z.string().uuid()).min(1).max(100),
  }),
  z.object({
    action: z.literal("map_criterion"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    submissionItemId: z.string().uuid().nullable().optional(),
    linkedDocId: z.string().uuid().nullable().optional(),
  }),
  z.object({
    action: z.literal("mark_submitted"),
    projectId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("reopen_submission"),
    projectId: z.string().uuid(),
  }),
]);

function isValidHttpUrl(raw: string | null | undefined): boolean {
  const s = raw?.trim() ?? "";
  if (!s) return false;
  try {
    const parsed = new URL(s);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    return parsed.hostname === "localhost" || parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = SubmissionActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized for this project." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const d = parsed.data;
  const nowIso = new Date().toISOString();

  if (d.action === "reopen_submission") {
    if (!perm.isOwner) return NextResponse.json({ data: null, error: "Only the project owner can reopen a submission." }, { status: 403 });
    const { data: updated, error } = await ctx.client
      .from("workspace_projects")
      .update({ status: "active", submitted_at: null, updated_at: nowIso })
      .eq("id", d.projectId)
      .select("id, status, submitted_at")
      .single();
    if (error || !updated) return NextResponse.json({ data: null, error: error?.message ?? "Reopen failed." }, { status: 500 });
    const { data: actRow } = await ctx.client
      .from("activity_events")
      .insert({ project_id: d.projectId, actor_id: user.id, type: "submission_reopened", entity_type: "workspace_project", entity_id: d.projectId, summary: "Reopened submission checklist" })
      .select("*")
      .single();
    return NextResponse.json({ data: { status: "active", submittedAt: null, activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null }, error: null });
  }

  const { data: projRow } = await ctx.client
    .from("workspace_projects")
    .select("status")
    .eq("id", d.projectId)
    .maybeSingle();
  if (projRow && String((projRow as { status: string }).status) === "submitted") {
    return NextResponse.json({ data: null, error: "Submission is locked. Owner must reopen it before making changes." }, { status: 409 });
  }

  if (d.action === "mark_submitted") {
    const { data: allItems } = await ctx.client
      .from("submission_items")
      .select("*")
      .eq("project_id", d.projectId);
    const rows = Array.isArray(allItems) ? (allItems as Record<string, unknown>[]).map(mapSubmissionItemRow) : [];
    const openRequired = rows.filter((i) => i.required && i.status !== "ready");
    if (openRequired.length > 0) {
      return NextResponse.json({ data: null, error: `${openRequired.length} required item(s) still open.` }, { status: 400 });
    }
    const invalidLinks = rows.filter((i) => i.required && i.requiresLink && !isValidHttpUrl(i.link));
    if (invalidLinks.length > 0) {
      return NextResponse.json({ data: null, error: `Valid URL missing for: ${invalidLinks[0].title}` }, { status: 400 });
    }

    const { error } = await ctx.client
      .from("workspace_projects")
      .update({ status: "submitted", submitted_at: nowIso, updated_at: nowIso })
      .eq("id", d.projectId);
    if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 });

    const { data: actRow } = await ctx.client
      .from("activity_events")
      .insert({ project_id: d.projectId, actor_id: user.id, type: "project_submitted", entity_type: "workspace_project", entity_id: d.projectId, summary: "Marked hackathon submission checklist as submitted" })
      .select("*")
      .single();
    return NextResponse.json({ data: { status: "submitted", submittedAt: nowIso, activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null }, error: null });
  }

  if (d.action === "create_item") {
    if (!perm.isOwner) return NextResponse.json({ data: null, error: "Only the project owner can add checklist items." }, { status: 403 });
    const { data: maxRows } = await ctx.client
      .from("submission_items")
      .select("sort")
      .eq("project_id", d.projectId)
      .order("sort", { ascending: false })
      .limit(1);
    const nextSort = (Array.isArray(maxRows) && maxRows[0] ? Number((maxRows[0] as { sort?: number }).sort ?? 0) : 0) + 1;
    const { data, error } = await ctx.client
      .from("submission_items")
      .insert({ project_id: d.projectId, group_name: d.groupName, title: d.title, required: d.required, requires_link: d.requiresLink, status: "open", source: "custom", sort: nextSort })
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Create failed." }, { status: 500 });
    return NextResponse.json({ data: { submissionItem: mapSubmissionItemRow(data as Record<string, unknown>) }, error: null }, { status: 201 });
  }

  if (d.action === "delete_item") {
    if (!perm.isOwner) return NextResponse.json({ data: null, error: "Only the project owner can delete custom items." }, { status: 403 });
    const { data: existing } = await ctx.client.from("submission_items").select("source").eq("id", d.id).eq("project_id", d.projectId).maybeSingle();
    if (!existing) return NextResponse.json({ data: null, error: "Item not found." }, { status: 404 });
    if (String((existing as { source?: string }).source) === "template") {
      return NextResponse.json({ data: null, error: "Template items cannot be deleted; mark optional instead." }, { status: 400 });
    }
    const { error } = await ctx.client.from("submission_items").delete().eq("id", d.id).eq("project_id", d.projectId);
    if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    return NextResponse.json({ data: { deleted: true }, error: null });
  }

  if (d.action === "reorder_items") {
    if (!perm.isOwner) return NextResponse.json({ data: null, error: "Only the project owner can reorder items." }, { status: 403 });
    await Promise.all(
      d.orderedIds.map((id, idx) =>
        ctx.client.from("submission_items").update({ sort: idx + 1 }).eq("id", id).eq("project_id", d.projectId)
      )
    );
    return NextResponse.json({ data: { reordered: true }, error: null });
  }

  if (d.action === "map_criterion") {
    if (!perm.isOwner) return NextResponse.json({ data: null, error: "Only the project owner can map judging criteria." }, { status: 403 });
    const { data, error } = await ctx.client
      .from("judging_criteria")
      .update({ submission_item_id: d.submissionItemId ?? null, linked_doc_id: d.linkedDocId ?? null })
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Mapping failed." }, { status: 500 });
    return NextResponse.json({ data: { criterion: mapJudgingRow(data as Record<string, unknown>) }, error: null });
  }

  // update_item
  const { data: prevRow } = await ctx.client.from("submission_items").select("*").eq("id", d.id).eq("project_id", d.projectId).maybeSingle();
  if (!prevRow) return NextResponse.json({ data: null, error: "Checklist item not found." }, { status: 404 });
  const prev = mapSubmissionItemRow(prevRow as Record<string, unknown>);

  if (!perm.isOwner && (d.required !== undefined || d.title !== undefined || d.ownerId !== undefined)) {
    return NextResponse.json({ data: null, error: "Only the project owner can edit item configuration or assignees." }, { status: 403 });
  }

  const nextStatus = d.status ?? prev.status;
  const nextLink = d.link !== undefined ? d.link : prev.link;
  if (nextStatus === "ready" && prev.requiresLink && !isValidHttpUrl(nextLink)) {
    return NextResponse.json({ data: null, error: `Enter a valid http(s) URL before marking "${prev.title}" Ready.` }, { status: 400 });
  }

  const updates: Record<string, unknown> = { status: nextStatus };
  if (d.link !== undefined) updates.link = d.link;
  if (d.note !== undefined) updates.note = d.note;
  if (d.ownerId !== undefined) updates.owner_id = d.ownerId;
  if (d.required !== undefined) updates.required = d.required;
  if (d.title !== undefined) updates.title = d.title;
  if (d.linkedDocId !== undefined) updates.linked_doc_id = d.linkedDocId;

  const { data: updatedRow, error } = await ctx.client
    .from("submission_items")
    .update(updates)
    .eq("id", d.id)
    .eq("project_id", d.projectId)
    .select("*")
    .single();
  if (error || !updatedRow) return NextResponse.json({ data: null, error: error?.message ?? "Update failed." }, { status: 500 });

  const mapped = mapSubmissionItemRow(updatedRow as Record<string, unknown>);
  let activity = null;
  if (nextStatus === "ready" && prev.status !== "ready") {
    const { data: actRow } = await ctx.client
      .from("activity_events")
      .insert({ project_id: d.projectId, actor_id: user.id, type: "submission_completed", entity_type: "submission_item", entity_id: mapped.id, summary: `Completed checklist item "${mapped.title}"` })
      .select("*")
      .single();
    if (actRow) activity = mapActivityRow(actRow as Record<string, unknown>);
  }

  return NextResponse.json({ data: { submissionItem: mapped, activity }, error: null });
}
