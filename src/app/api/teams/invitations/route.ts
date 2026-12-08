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
  const recipientId = typeof body.recipientId === "string" ? body.recipientId.trim() : "";
  if (!teamId || !recipientId) {
    return NextResponse.json({ data: null, error: "Team ID and recipient are required." }, { status: 400 });
  }
  if (recipientId === user.id) {
    return NextResponse.json({ data: null, error: "You cannot invite yourself." }, { status: 400 });
  }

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
  if (!team || String(team.owner_id) !== user.id) {
    return NextResponse.json({ data: null, error: "Only the team owner can send invitations." }, { status: 403 });
  }

  const { data: existingInv } = await client
    .from("team_invitations")
    .select("id")
    .eq("team_id", teamId)
    .eq("recipient_id", recipientId)
    .eq("status", "pending")
    .maybeSingle();

  if (existingInv) {
    return NextResponse.json({ data: null, error: "A pending invitation already exists for this user." }, { status: 409 });
  }

  await ensureUserProfile(client, user);
  const { data: inv, error: invErr } = await client
    .from("team_invitations")
    .insert({ team_id: teamId, sender_id: user.id, recipient_id: recipientId, status: "pending" })
    .select("*")
    .single();

  if (invErr || !inv) {
    return NextResponse.json({ data: null, error: "Failed to send team invitation." }, { status: 500 });
  }

  const senderName = user.fullName || user.email.split("@")[0] || "A builder";
  await createNotificationIfEnabled(client, {
    recipientUserId: recipientId,
    actorUserId: user.id,
    type: "team_invite",
    title: "Team Invitation Received",
    message: `${senderName} invited you to join ${String(team.name)}.`,
    href: "/team-hub",
    relatedEntityType: "team_invitation",
    relatedEntityId: String(inv.id),
    dedupeKey: `team_invite:${String(inv.id)}`,
  });

  return NextResponse.json({ data: { invitation: inv }, error: null }, { status: 201 });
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
    return NextResponse.json({ data: null, error: "Invitation ID and valid status are required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: inv } = await client
    .from("team_invitations")
    .select("id, team_id, sender_id, recipient_id, status")
    .eq("id", id)
    .eq("recipient_id", user.id)
    .maybeSingle();

  if (!inv || inv.status !== "pending") {
    return NextResponse.json({ data: null, error: "Pending invitation not found." }, { status: 404 });
  }

  const { error: updErr } = await client
    .from("team_invitations")
    .update({ status })
    .eq("id", id)
    .eq("recipient_id", user.id);

  if (updErr) {
    return NextResponse.json({ data: null, error: "Failed to update invitation." }, { status: 500 });
  }

  const { data: team } = await client.from("teams").select("name").eq("id", inv.team_id).maybeSingle();
  const teamName = String(team?.name ?? "your team");
  const actorName = user.fullName || user.email.split("@")[0] || "A teammate";

  if (status === "accepted") {
    await ensureUserProfile(client, user);
    await client
      .from("team_members")
      .upsert({ team_id: inv.team_id, user_id: user.id, role: "member" }, { onConflict: "team_id,user_id" });

    await createNotificationIfEnabled(client, {
      recipientUserId: String(inv.sender_id),
      actorUserId: user.id,
      type: "team_member_joined",
      title: "Team Member Joined",
      message: `${actorName} accepted your invitation to join ${teamName}.`,
      href: "/team-hub",
      relatedEntityType: "team",
      relatedEntityId: String(inv.team_id),
      dedupeKey: `team_member_joined:${String(inv.id)}`,
    });
  } else {
    await createNotificationIfEnabled(client, {
      recipientUserId: String(inv.sender_id),
      actorUserId: user.id,
      type: "team",
      title: "Team Invitation Declined",
      message: `${actorName} declined the invitation to ${teamName}.`,
      href: "/team-hub",
      relatedEntityType: "team",
      relatedEntityId: String(inv.team_id),
      dedupeKey: `team_invite_declined:${String(inv.id)}`,
    });
  }

  return NextResponse.json({ data: { id, status }, error: null }, { status: 200 });
}
