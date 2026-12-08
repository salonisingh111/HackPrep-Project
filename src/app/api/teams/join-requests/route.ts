import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled, ensureUserProfile, getDbClient } from "@/lib/notifications/server";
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

  const teamId = typeof body.teamId === "string" ? body.teamId.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 300) : "";
  if (!teamId) return NextResponse.json({ data: null, error: "Team ID is required." }, { status: 400 });

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: team, error: teamErr } = await client
    .from("teams")
    .select("id, name, owner_id")
    .eq("id", teamId)
    .maybeSingle();

  if (teamErr && isMissingSchemaRelation(teamErr.code, teamErr.message)) {
    return NextResponse.json({ data: null, error: "Team tables are missing. Run migrations 0001–0006." }, { status: 503 });
  }
  if (!team) return NextResponse.json({ data: null, error: "Team not found." }, { status: 404 });
  if (String(team.owner_id) === user.id) {
    return NextResponse.json({ data: null, error: "You already own this team." }, { status: 400 });
  }

  await ensureUserProfile(client, user);
  const { data: reqRow, error: insErr } = await client
    .from("team_join_requests")
    .upsert(
      { team_id: teamId, requester_id: user.id, message, status: "pending", updated_at: new Date().toISOString() },
      { onConflict: "team_id,requester_id" }
    )
    .select("*")
    .single();

  if (insErr || !reqRow) {
    return NextResponse.json({ data: null, error: "Failed to submit join request." }, { status: 500 });
  }

  const requesterName = user.fullName || user.email.split("@")[0] || "A builder";
  await createNotificationIfEnabled(client, {
    recipientUserId: String(team.owner_id),
    actorUserId: user.id,
    type: "team_join_request",
    title: "New Team Join Request",
    message: `${requesterName} requested to join ${String(team.name)}.`,
    href: "/team-hub",
    relatedEntityType: "team_join_request",
    relatedEntityId: String(reqRow.id),
    dedupeKey: `team_join_req:${String(reqRow.id)}`,
  });

  return NextResponse.json({ data: { joinRequest: reqRow }, error: null }, { status: 201 });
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
  const status = body.status === "accepted" || body.status === "declined" ? body.status : "";
  if (!id || !status) {
    return NextResponse.json({ data: null, error: "Join request ID and valid status are required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: reqRow } = await client
    .from("team_join_requests")
    .select("id, team_id, requester_id, status")
    .eq("id", id)
    .maybeSingle();

  if (!reqRow || reqRow.status !== "pending") {
    return NextResponse.json({ data: null, error: "Pending join request not found." }, { status: 404 });
  }

  const { data: team } = await client
    .from("teams")
    .select("id, name, owner_id")
    .eq("id", reqRow.team_id)
    .maybeSingle();

  if (!team || String(team.owner_id) !== user.id) {
    return NextResponse.json({ data: null, error: "Only the team owner can respond to join requests." }, { status: 403 });
  }

  await client
    .from("team_join_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (status === "accepted") {
    await client
      .from("team_members")
      .upsert(
        { team_id: reqRow.team_id, user_id: reqRow.requester_id, role: "member" },
        { onConflict: "team_id,user_id" }
      );
  }

  await createNotificationIfEnabled(client, {
    recipientUserId: String(reqRow.requester_id),
    actorUserId: user.id,
    type: "team_join_result",
    title: status === "accepted" ? "Join Request Accepted" : "Join Request Declined",
    message:
      status === "accepted"
        ? `Your request to join ${String(team.name)} was accepted.`
        : `Your request to join ${String(team.name)} was declined.`,
    href: "/team-hub",
    relatedEntityType: "team",
    relatedEntityId: String(team.id),
    dedupeKey: `team_join_result:${id}:${status}`,
  });

  return NextResponse.json({ data: { id, status }, error: null }, { status: 200 });
}
