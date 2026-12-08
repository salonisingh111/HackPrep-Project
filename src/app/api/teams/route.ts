import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (name.length < 2) {
    return NextResponse.json({ data: null, error: "Team name must be at least 2 characters." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  await ensureUserProfile(client, user);
  const { data: team, error } = await client
    .from("teams")
    .insert({ name, description, owner_id: user.id })
    .select("id, name, description, owner_id")
    .single();

  if (error || !team) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        { data: null, error: "Team tables are missing. Run migrations 0001–0006 in Supabase." },
        { status: 503 }
      );
    }
    return NextResponse.json({ data: null, error: "Failed to create team." }, { status: 500 });
  }

  await client
    .from("team_members")
    .upsert({ team_id: team.id, user_id: user.id, role: "owner" }, { onConflict: "team_id,user_id" });

  return NextResponse.json({ data: { team }, error: null }, { status: 201 });
}
