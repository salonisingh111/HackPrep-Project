import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getWorkspaceClient, verifyWorkspaceMember } from "@/lib/workspace/foundation-server";
import { mapActivityRow, mapCheckinRow } from "@/lib/workspace/mappers";

const ActivityPostSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("upsert_checkin"),
    projectId: z.string().uuid(),
    did: z.string().trim().min(2, "Describe what you completed.").max(600),
    next: z.string().trim().min(2, "Describe what you plan next.").max(600),
    blockers: z.string().trim().max(400).nullable().optional(),
  }),
  z.object({
    action: z.literal("update_focus"),
    projectId: z.string().uuid(),
    targetUserId: z.string().optional(),
    projectFocus: z.string().trim().max(120),
  }),
]);

function getTodayInTimezone(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const projectId = req.nextUrl.searchParams.get("projectId") ?? "";
  const filter = req.nextUrl.searchParams.get("filter") ?? "all";
  const offset = Math.max(0, Number(req.nextUrl.searchParams.get("offset") ?? 0) || 0);
  const limit = Math.min(40, Math.max(5, Number(req.nextUrl.searchParams.get("limit") ?? 20) || 20));
  if (!z.string().uuid().safeParse(projectId).success) {
    return NextResponse.json({ data: null, error: "Valid projectId is required." }, { status: 400 });
  }

  const ctx = await getWorkspaceClient();
  if (!ctx) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  const perm = await verifyWorkspaceMember(ctx.client, user.id, projectId);
  if (!perm.isMember) return NextResponse.json({ data: null, error: "Not authorized for this project." }, { status: 403 });

  const fetchWindow = offset + limit + 1;
  const wantCheckins = filter === "all" || filter === "checkins";
  const wantEvents = filter === "all" || filter === "tasks" || filter === "docs";

  let eventsQuery = ctx.client
    .from("activity_events")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(fetchWindow);

  if (filter === "tasks") eventsQuery = eventsQuery.like("type", "task_%");
  else if (filter === "docs") eventsQuery = eventsQuery.like("type", "document_%");
  else eventsQuery = eventsQuery.not("type", "eq", "checkin_posted");

  const [checkRes, actRes] = await Promise.all([
    wantCheckins
      ? ctx.client.from("checkins").select("*").eq("project_id", projectId).order("created_at", { ascending: false }).limit(fetchWindow)
      : Promise.resolve({ data: [], error: null }),
    wantEvents ? eventsQuery : Promise.resolve({ data: [], error: null }),
  ]);

  const checkins = Array.isArray(checkRes.data) ? (checkRes.data as Record<string, unknown>[]).map(mapCheckinRow) : [];
  const activities = Array.isArray(actRes.data) ? (actRes.data as Record<string, unknown>[]).map(mapActivityRow) : [];

  const merged = [
    ...checkins.map((c) => ({ kind: "checkin" as const, createdAt: c.createdAt, checkin: c })),
    ...activities.map((a) => ({ kind: "event" as const, createdAt: a.createdAt, activity: a })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const page = merged.slice(offset, offset + limit);
  const hasMore = merged.length > offset + limit;
  const actorIds = Array.from(
    new Set(page.map((p) => (p.kind === "checkin" ? p.checkin.userId : p.activity.actorId)).filter(Boolean))
  );

  let profiles: { userId: string; fullName: string; username: string; avatarUrl: string }[] = [];
  if (actorIds.length > 0) {
    const { data: pRows } = await ctx.client
      .from("user_profiles")
      .select("user_id, full_name, username, avatar_url")
      .in("user_id", actorIds);
    if (Array.isArray(pRows)) {
      profiles = (pRows as Record<string, unknown>[]).map((r) => ({
        userId: String(r.user_id),
        fullName: String(r.full_name || r.username || "Former member"),
        username: String(r.username ?? ""),
        avatarUrl: String(r.avatar_url ?? ""),
      }));
    }
  }

  return NextResponse.json({ data: { items: page, hasMore, profiles }, error: null });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = ActivityPostSchema.safeParse(body);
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

  if (d.action === "update_focus") {
    const targetId = d.targetUserId && perm.isOwner ? d.targetUserId : user.id;
    if (d.targetUserId && d.targetUserId !== user.id && !perm.isOwner) {
      return NextResponse.json({ data: null, error: "Only owners can edit another member's focus." }, { status: 403 });
    }
    const { data: existing } = await ctx.client
      .from("workspace_member_availability")
      .select("hours_available")
      .eq("project_id", d.projectId)
      .eq("user_id", targetId)
      .maybeSingle();

    const hours = existing ? Number((existing as { hours_available?: number }).hours_available ?? 0) : 0;
    const { data: upserted, error } = await ctx.client
      .from("workspace_member_availability")
      .upsert(
        { project_id: d.projectId, user_id: targetId, hours_available: hours, project_focus: d.projectFocus, updated_at: nowIso },
        { onConflict: "project_id,user_id" }
      )
      .select("*")
      .single();

    if (error || !upserted) {
      return NextResponse.json({ data: null, error: error?.message ?? "Failed to update project focus." }, { status: 500 });
    }

    const { data: actRow } = await ctx.client
      .from("activity_events")
      .insert({
        project_id: d.projectId,
        actor_id: user.id,
        type: "focus_updated",
        entity_type: "workspace_member_availability",
        entity_id: targetId,
        summary: d.projectFocus ? `Set project focus to "${d.projectFocus}"` : "Cleared project focus",
      })
      .select("*")
      .single();

    return NextResponse.json({
      data: {
        availability: {
          projectId: String((upserted as { project_id: string }).project_id),
          userId: String((upserted as { user_id: string }).user_id),
          hoursAvailable: Number((upserted as { hours_available?: number }).hours_available ?? 0),
          projectFocus: String((upserted as { project_focus?: string }).project_focus ?? ""),
          updatedAt: String((upserted as { updated_at: string }).updated_at),
        },
        activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null,
      },
      error: null,
    });
  }

  const { data: proj } = await ctx.client
    .from("workspace_projects")
    .select("timezone")
    .eq("id", d.projectId)
    .maybeSingle();
  const todayStr = getTodayInTimezone(String((proj as { timezone?: string } | null)?.timezone ?? "UTC"));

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
      .eq("id", String((existing as { id: string }).id))
      .select("*")
      .single();
    if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed to update check-in." }, { status: 500 });
    return NextResponse.json({ data: { checkin: mapCheckinRow(data as Record<string, unknown>), isEdited: true, activity: null }, error: null });
  }

  const { data, error } = await ctx.client
    .from("checkins")
    .insert({ project_id: d.projectId, user_id: user.id, checkin_date: todayStr, did: d.did, next: d.next, blockers: d.blockers ?? null })
    .select("*")
    .single();
  if (error || !data) return NextResponse.json({ data: null, error: error?.message ?? "Failed to post check-in." }, { status: 500 });

  const mappedCheckin = mapCheckinRow(data as Record<string, unknown>);
  const { data: actRow } = await ctx.client
    .from("activity_events")
    .insert({
      project_id: d.projectId,
      actor_id: user.id,
      type: "checkin_posted",
      entity_type: "checkin",
      entity_id: mappedCheckin.id,
      summary: `Check-in: ${d.did.slice(0, 70)}`,
    })
    .select("*")
    .single();

  return NextResponse.json(
    { data: { checkin: mappedCheckin, isEdited: false, activity: actRow ? mapActivityRow(actRow as Record<string, unknown>) : null }, error: null },
    { status: 201 }
  );
}
