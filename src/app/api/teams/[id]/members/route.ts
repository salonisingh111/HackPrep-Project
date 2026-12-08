import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled, getDbClient } from "@/lib/notifications/server";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const { id: teamId } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const targetUserId = typeof body.userId === "string" && body.userId.trim() ? body.userId.trim() : user.id;
  const client = getDbClient();
  if (!client) return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });

  const { data: team } = await client.from("teams").select("id, name, owner_id").eq("id", teamId).maybeSingle();
  if (!team) return NextResponse.json({ data: null, error: "Team not found." }, { status: 404 });

  const isOwner = String(team.owner_id) === user.id;
  if (!isOwner && targetUserId !== user.id) {
    return NextResponse.json({ data: null, error: "Not authorized to remove this member." }, { status: 403 });
  }
  if (isOwner && targetUserId === user.id) {
    return NextResponse.json({ data: null, error: "Team owner cannot leave without deleting the team." }, { status: 400 });
  }

  const { error } = await client
    .from("team_members")
    .delete()
    .eq("team_id", teamId)
    .eq("user_id", targetUserId);

  if (error) return NextResponse.json({ data: null, error: "Failed to remove team member." }, { status: 500 });

  if (isOwner && targetUserId !== user.id) {
    await createNotificationIfEnabled(client, {
      recipientUserId: targetUserId,
      actorUserId: user.id,
      type: "team_member_removed",
      title: "Removed from Team",
      message: `You were removed from ${String(team.name)}.`,
      href: "/team-hub",
      relatedEntityType: "team",
      relatedEntityId: teamId,
    });
  }

  return NextResponse.json({ data: { removed: true }, error: null }, { status: 200 });
}
