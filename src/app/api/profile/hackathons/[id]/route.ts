import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getProfileDbClient } from "@/lib/profile/load-profile";
import type { HackathonRecordType } from "@/lib/profile/types";

const TABLE_MAP: Record<HackathonRecordType, string> = {
  participation: "hackathon_participations",
  achievement: "hackathon_achievements",
  preparation: "hackathon_preparations",
};

function resolveType(raw: unknown): HackathonRecordType | null {
  if (raw === "participation" || raw === "achievement" || raw === "preparation") {
    return raw;
  }
  return null;
}

function asStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const recordType = resolveType(body.recordType);
  if (!recordType) {
    return NextResponse.json({ data: null, error: "Invalid hackathon record type." }, { status: 400 });
  }

  const client = getProfileDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const table = TABLE_MAP[recordType];
  let patch: Record<string, unknown> = {};

  if (recordType === "participation") {
    patch = {
      hackathon_name: asStr(body.hackathonName),
      organizer: asStr(body.organizer),
      year: Number(body.year),
      mode: asStr(body.mode) || "Online",
      domain: asStr(body.domain),
      team_name: asStr(body.teamName),
      participation_status: asStr(body.participationStatus) || "Completed",
      project_name: asStr(body.projectName),
      achievement: asStr(body.achievement) || "Participated without an award",
    };
  } else if (recordType === "achievement") {
    patch = {
      hackathon_name: asStr(body.hackathonName),
      position: asStr(body.position) || "Participated without an award",
      year: Number(body.year),
      project_name: asStr(body.projectName),
      description: asStr(body.description),
      proof_url: asStr(body.proofUrl),
    };
  } else {
    patch = {
      hackathon_name: asStr(body.hackathonName),
      organizer: asStr(body.organizer),
      event_date: asStr(body.eventDate),
      domain: asStr(body.domain),
      preparation_status: asStr(body.preparationStatus) || "Researching",
      team_status: asStr(body.teamStatus),
      project_idea_status: asStr(body.projectIdeaStatus),
      official_url: asStr(body.officialUrl),
    };
  }

  const { data, error } = await client
    .from(table)
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ data: null, error: "Failed to update hackathon record." }, { status: 400 });
  }

  return NextResponse.json({ data: { record: data }, error: null }, { status: 200 });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const recordType = resolveType(request.nextUrl.searchParams.get("type"));
  if (!recordType) {
    return NextResponse.json({ data: null, error: "Invalid hackathon record type." }, { status: 400 });
  }

  const client = getProfileDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const { error } = await client
    .from(TABLE_MAP[recordType])
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ data: null, error: "Failed to delete hackathon record." }, { status: 500 });
  }

  return NextResponse.json({ data: { deleted: true }, error: null }, { status: 200 });
}
