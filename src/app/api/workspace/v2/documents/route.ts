import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapActivityRow, mapDocumentRow, mapDocumentVersionRow, mapSubmissionItemRow } from "@/lib/workspace/mappers";

const DocActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save_document"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    title: z.string().trim().min(1).max(160).optional(),
    content: z.string().max(40000),
    forceVersion: z.boolean().optional().default(true),
    isRestore: z.boolean().optional().default(false),
  }),
  z.object({
    action: z.literal("create_document"),
    projectId: z.string().uuid(),
    kind: z.enum(["problem", "solution", "features", "architecture", "team_responsibilities", "decision_log", "custom"]),
    title: z.string().trim().min(1).max(160),
    content: z.string().max(40000).optional().default(""),
  }),
  z.object({
    action: z.literal("link_tasks"),
    projectId: z.string().uuid(),
    id: z.string().uuid(),
    linkedTaskIds: z.array(z.string().uuid()).max(50),
  }),
  z.object({
    action: z.literal("add_to_submission"),
    projectId: z.string().uuid(),
    docId: z.string().uuid(),
    submissionItemId: z.string().uuid(),
    markReady: z.boolean().optional().default(false),
  }),
]);

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = DocActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ data: null, error: parsed.error.issues[0]?.message ?? "Invalid document action." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const perm = await verifyWorkspaceMember(ctx.client, user.id, parsed.data.projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized." }, { status: 403 });
  if (!perm.canEdit) return NextResponse.json({ data: null, error: "Viewer role is read-only." }, { status: 403 });

  const d = parsed.data;
  const nowIso = new Date().toISOString();

  if (d.action === "create_document") {
    const { data, error } = await ctx.client
      .from("documents")
      .insert({ project_id: d.projectId, kind: d.kind, title: d.title, content: d.content, updated_by: user.id, updated_at: nowIso })
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Create failed." }, { status: 500 });
    const doc = mapDocumentRow(data as Record<string, unknown>);
    const { data: ver } = await ctx.client
      .from("document_versions")
      .insert({ document_id: doc.id, project_id: d.projectId, content: doc.content, saved_by: user.id, saved_at: nowIso })
      .select("*")
      .single();
    await ctx.client.from("activity_events").insert({
      project_id: d.projectId, actor_id: user.id, type: "document_created", entity_type: "document",
      entity_id: doc.id, summary: `Created document "${doc.title}"`,
    });
    return NextResponse.json({ data: { document: doc, version: ver ? mapDocumentVersionRow(ver as Record<string, unknown>) : null }, error: null }, { status: 201 });
  }

  if (d.action === "save_document") {
    const { data, error } = await ctx.client
      .from("documents")
      .update({ content: d.content, ...(d.title ? { title: d.title } : {}), updated_by: user.id, updated_at: nowIso })
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Save failed." }, { status: 500 });

    const doc = mapDocumentRow(data as Record<string, unknown>);
    let shouldCreateVersion = d.forceVersion || d.isRestore;
    if (!shouldCreateVersion) {
      const { data: lastVer } = await ctx.client
        .from("document_versions")
        .select("saved_at")
        .eq("document_id", d.id)
        .order("saved_at", { ascending: false })
        .limit(1);
      const lastIso = Array.isArray(lastVer) && lastVer[0] ? String((lastVer[0] as { saved_at?: string }).saved_at ?? "") : "";
      const elapsed = lastIso ? Date.now() - new Date(lastIso).getTime() : Infinity;
      shouldCreateVersion = Number.isNaN(elapsed) || elapsed >= 5 * 60_000;
    }

    let createdVer = null;
    if (shouldCreateVersion) {
      const { data: verRow } = await ctx.client
        .from("document_versions")
        .insert({ document_id: d.id, project_id: d.projectId, content: d.content, saved_by: user.id, saved_at: nowIso })
        .select("*")
        .single();
      if (verRow) createdVer = mapDocumentVersionRow(verRow as Record<string, unknown>);
    }

    let activity = null;
    if (d.forceVersion || d.isRestore) {
      const { data: actRow } = await ctx.client
        .from("activity_events")
        .insert({
          project_id: d.projectId, actor_id: user.id,
          type: d.isRestore ? "document_restored" : "document_updated",
          entity_type: "document", entity_id: doc.id,
          summary: `${d.isRestore ? "Restored version of" : "Updated document"} "${doc.title}"`,
        })
        .select("*")
        .single();
      if (actRow) activity = mapActivityRow(actRow as Record<string, unknown>);
    } else {
      const sinceIso = new Date(Date.now() - 3 * 60_000).toISOString();
      const { data: recentAct } = await ctx.client
        .from("activity_events")
        .select("id")
        .eq("project_id", d.projectId)
        .eq("actor_id", user.id)
        .eq("entity_type", "document")
        .eq("entity_id", doc.id)
        .gte("created_at", sinceIso)
        .limit(1);
      if (!Array.isArray(recentAct) || recentAct.length === 0) {
        const { data: actRow } = await ctx.client
          .from("activity_events")
          .insert({
            project_id: d.projectId, actor_id: user.id,
            type: "document_updated", entity_type: "document", entity_id: doc.id,
            summary: `Updated document "${doc.title}"`,
          })
          .select("*")
          .single();
        if (actRow) activity = mapActivityRow(actRow as Record<string, unknown>);
      }
    }

    return NextResponse.json({ data: { document: doc, version: createdVer, activity }, error: null }, { status: 200 });
  }

  if (d.action === "link_tasks") {
    const { data, error } = await ctx.client
      .from("documents")
      .update({ linked_task_ids: d.linkedTaskIds, updated_by: user.id, updated_at: nowIso })
      .eq("id", d.id)
      .eq("project_id", d.projectId)
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed to link tasks." }, { status: 500 });
    return NextResponse.json({ data: { document: mapDocumentRow(data as Record<string, unknown>) }, error: null });
  }

  const docLink = `/workspace/${encodeURIComponent(d.projectId)}/docs?doc=${encodeURIComponent(d.docId)}`;
  const { data: subRow, error: subErr } = await ctx.client
    .from("submission_items")
    .update({ link: docLink, linked_doc_id: d.docId, ...(d.markReady ? { status: "ready" } : {}) })
    .eq("id", d.submissionItemId)
    .eq("project_id", d.projectId)
    .select("*")
    .single();
  if (subErr || !subRow) return NextResponse.json({ data: null, error: subErr?.message ?? "Failed to link submission item." }, { status: 500 });

  return NextResponse.json({ data: { submissionItem: mapSubmissionItemRow(subRow as Record<string, unknown>) }, error: null });
}
