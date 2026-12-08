import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { createNotificationIfEnabled } from "@/lib/notifications/server";
import { getProfileDbClient, isMissingTable } from "@/lib/profile/load-profile";
import type { HackathonRecordType } from "@/lib/profile/types";

function asStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function isOptionalUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const recordType = asStr(body.recordType) as HackathonRecordType;
  const hackathonName = asStr(body.hackathonName);
  if (!hackathonName) {
    return NextResponse.json({ data: null, error: "Hackathon name is required." }, { status: 400 });
  }

  const client = getProfileDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { error: parentErr } = await client.from("user_profiles").upsert(
    { user_id: user.id, email: user.email, full_name: user.fullName || user.email.split("@")[0] },
    { onConflict: "user_id" }
  );

  if (parentErr) {
    return NextResponse.json(
      {
        data: null,
        error: isMissingTable(parentErr.code, parentErr.message)
          ? "Hackathon tables are not created yet. Run `0004_profile_and_hackathons.sql` in Supabase."
          : "Unable to initialize profile before saving hackathon record.",
      },
      { status: isMissingTable(parentErr.code, parentErr.message) ? 503 : 500 }
    );
  }

  if (recordType === "participation") {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return NextResponse.json({ data: null, error: "Please enter a valid year." }, { status: 400 });
    }

    const { data, error } = await client
      .from("hackathon_participations")
      .insert({
        user_id: user.id,
        hackathon_name: hackathonName,
        organizer: asStr(body.organizer),
        year,
        mode: ["Online", "Offline", "Hybrid"].includes(asStr(body.mode)) ? asStr(body.mode) : "Online",
        domain: asStr(body.domain),
        team_name: asStr(body.teamName),
        participation_status: asStr(body.participationStatus) || "Completed",
        project_name: asStr(body.projectName),
        achievement: asStr(body.achievement) || "Participated without an award",
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { data: null, error: "A participation record for this hackathon and year already exists." },
          { status: 409 }
        );
      }
      return NextResponse.json({ data: null, error: "Failed to save hackathon participation." }, { status: 500 });
    }
    return NextResponse.json({ data: { record: data }, error: null }, { status: 201 });
  }

  if (recordType === "achievement") {
    const year = Number(body.year);
    const proofUrl = asStr(body.proofUrl);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return NextResponse.json({ data: null, error: "Please enter a valid year." }, { status: 400 });
    }
    if (!isOptionalUrl(proofUrl)) {
      return NextResponse.json({ data: null, error: "Proof URL must start with http:// or https://." }, { status: 400 });
    }

    const { data, error } = await client
      .from("hackathon_achievements")
      .insert({
        user_id: user.id,
        hackathon_name: hackathonName,
        position: asStr(body.position) || "Participated without an award",
        year,
        project_name: asStr(body.projectName),
        description: asStr(body.description),
        proof_url: proofUrl,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ data: null, error: "Failed to save hackathon achievement." }, { status: 500 });
    }
    return NextResponse.json({ data: { record: data }, error: null }, { status: 201 });
  }

  if (recordType === "preparation") {
    const officialUrl = asStr(body.officialUrl);
    if (!isOptionalUrl(officialUrl)) {
      return NextResponse.json({ data: null, error: "Official URL must start with http:// or https://." }, { status: 400 });
    }

    const { data, error } = await client
      .from("hackathon_preparations")
      .insert({
        user_id: user.id,
        hackathon_name: hackathonName,
        organizer: asStr(body.organizer),
        event_date: asStr(body.eventDate),
        domain: asStr(body.domain),
        preparation_status: asStr(body.preparationStatus) || "Researching",
        team_status: asStr(body.teamStatus),
        project_idea_status: asStr(body.projectIdeaStatus),
        official_url: officialUrl,
        workspace_project_id: asStr(body.workspaceProjectId),
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ data: null, error: "Failed to save preparation record." }, { status: 500 });
    }

    const prepStatus = asStr(body.preparationStatus) || "Researching";
    const eventDateStr = asStr(body.eventDate);
    const parsedTime = eventDateStr ? new Date(eventDateStr).getTime() : NaN;
    const msUntilEvent = Number.isFinite(parsedTime) ? parsedTime - Date.now() : NaN;
    const isDueSoon = Number.isFinite(msUntilEvent) && msUntilEvent > 0 && msUntilEvent <= 1000 * 60 * 60 * 48;

    if (prepStatus === "Final Preparation" || isDueSoon) {
      const notifType = prepStatus === "Final Preparation" ? "hackathon_submission" : "hackathon_prep";
      await createNotificationIfEnabled(client, {
        recipientUserId: user.id,
        recipientEmail: user.email,
        recipientName: user.fullName,
        type: notifType,
        title: prepStatus === "Final Preparation" ? "Submission Preparation Due" : "Upcoming Hackathon Reminder",
        message: `${hackathonName}${eventDateStr ? ` (${eventDateStr})` : ""} is in ${prepStatus}.`,
        href: "/profile",
        relatedEntityType: "hackathon_preparation",
        relatedEntityId: String((data as { id?: string }).id ?? hackathonName),
        dedupeKey: `hack_prep:${String((data as { id?: string }).id ?? hackathonName)}:${notifType}`,
      });
    }

    return NextResponse.json({ data: { record: data }, error: null }, { status: 201 });
  }

  return NextResponse.json({ data: null, error: "Invalid hackathon record type." }, { status: 400 });
}
