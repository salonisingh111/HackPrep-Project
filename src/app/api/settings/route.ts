import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { ensureUserProfile } from "@/lib/notifications/server";
import {
  getSettingsDbClient,
  isMissingSchemaRelation,
  loadUserSettings,
} from "@/lib/settings/server";
import {
  validateAiPreferences,
  validateDisplayPrefs,
  validateNotificationSettings,
  validatePrivacySettings,
} from "@/lib/settings/validation";

const MIGRATION_ERROR =
  "Settings tables are not created yet in Supabase. Run `0004_profile_and_hackathons.sql` and `0005_user_settings_and_privacy.sql` in the Supabase SQL Editor.";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const data = await loadUserSettings(user.id);
  return NextResponse.json({ data, error: null }, { status: 200 });
}

export async function PUT(request: NextRequest) {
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

  const section = typeof body.section === "string" ? body.section.trim() : "";
  const client = getSettingsDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  if (section === "appearance") {
    const parsed = validateDisplayPrefs(body.appearance ?? body);
    const hasProfile = await ensureUserProfile(client, user);
    if (!hasProfile) {
      return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
    }
    const { error } = await client.from("user_settings").upsert(
      {
        user_id: user.id,
        theme: parsed.theme,
        density: parsed.density,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      if (isMissingSchemaRelation(error.code, error.message)) {
        return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
      }
      return NextResponse.json({ data: null, error: "Failed to save display settings." }, { status: 500 });
    }
    return NextResponse.json({ data: { saved: true, appearance: parsed }, error: null });
  }

  if (section === "notifications") {
    const n = validateNotificationSettings(body.notifications ?? body);
    const hasProfile = await ensureUserProfile(client, user);
    if (!hasProfile) {
      return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
    }
    const { error } = await client.from("user_settings").upsert(
      {
        user_id: user.id,
        notify_in_app: n.inApp,
        notify_team_invites: n.teamInvites,
        notify_team_join_requests: n.teamJoinRequests,
        notify_team_new_members: n.teamNewMembers,
        notify_team_updates: n.teamUpdates,
        notify_project_task_assigned: n.projectTaskAssigned,
        notify_project_task_deadlines: n.projectTaskDeadlines,
        notify_project_updates: n.projectUpdates,
        notify_project_milestones: n.projectMilestones,
        notify_hackathon_prep: n.hackathonPrep,
        notify_hackathon_deadlines: n.hackathonDeadlines,
        notify_hackathon_submissions: n.hackathonSubmissions,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      if (isMissingSchemaRelation(error.code, error.message)) {
        return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
      }
      return NextResponse.json({ data: null, error: "Failed to save notification preferences." }, { status: 500 });
    }
    return NextResponse.json({ data: { saved: true, notifications: n }, error: null });
  }

  if (section === "privacy") {
    const p = validatePrivacySettings(body.privacy ?? body);
    const { error } = await client.from("user_profiles").upsert(
      {
        user_id: user.id,
        email: user.email,
        full_name: user.fullName || user.email.split("@")[0] || "Builder",
        is_public: p.isPublic,
        allow_discovery: p.allowDiscovery,
        show_skills: p.showSkills,
        show_achievements: p.showAchievements,
        show_collaboration_availability: p.showCollaborationAvailability,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      if (isMissingSchemaRelation(error.code, error.message)) {
        return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
      }
      return NextResponse.json({ data: null, error: "Failed to save privacy settings." }, { status: 500 });
    }
    return NextResponse.json({ data: { saved: true, privacy: p }, error: null });
  }

  if (section === "ai") {
    const ai = validateAiPreferences(body.aiPreferences ?? body);
    const hasProfile = await ensureUserProfile(client, user);
    if (!hasProfile) {
      return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
    }
    const { error: settingsErr } = await client.from("user_settings").upsert(
      {
        user_id: user.id,
        ai_preferred_domains: ai.preferredDomains,
        ai_preferred_technologies: ai.preferredTechnologies,
        ai_default_difficulty: ai.defaultDifficulty,
        ai_preferred_project_type: ai.preferredProjectType,
        ai_default_team_size: ai.defaultTeamSize,
        ai_preferred_duration: ai.preferredDuration,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (settingsErr) {
      if (isMissingSchemaRelation(settingsErr.code, settingsErr.message)) {
        return NextResponse.json({ data: null, error: MIGRATION_ERROR }, { status: 503 });
      }
      return NextResponse.json({ data: null, error: "Failed to save AI preferences." }, { status: 500 });
    }

    // Keep user_profiles aligned when user_profiles exists (ignore missing table silently if 0004 wasn't run)
    await client.from("user_profiles").upsert(
      {
        user_id: user.id,
        email: user.email,
        full_name: user.fullName || user.email.split("@")[0] || "Builder",
        preferred_domains: ai.preferredDomains,
        preferred_technologies: ai.preferredTechnologies,
        preferred_team_size: ai.defaultTeamSize,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    return NextResponse.json({ data: { saved: true, aiPreferences: ai }, error: null });
  }

  return NextResponse.json({ data: null, error: "Invalid settings section." }, { status: 400 });
}
