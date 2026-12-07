import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getProfileDbClient, isMissingTable } from "@/lib/profile/load-profile";
import type { SkillCategory, SkillLevel } from "@/lib/profile/types";

function isOptionalHttpUrl(value: unknown): boolean {
  if (typeof value !== "string" || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(value.filter((item): item is string => typeof item === "string").map((s) => s.trim()).filter(Boolean))
  );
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

  const client = getProfileDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const section = asString(body.section);

  if (section === "personal") {
    const fullName = asString(body.fullName);
    if (!fullName) {
      return NextResponse.json({ data: null, error: "Full name is required." }, { status: 400 });
    }
    if (
      !isOptionalHttpUrl(body.portfolioUrl) ||
      !isOptionalHttpUrl(body.githubUrl) ||
      !isOptionalHttpUrl(body.linkedinUrl)
    ) {
      return NextResponse.json(
        { data: null, error: "Portfolio, GitHub, and LinkedIn URLs must start with http:// or https://." },
        { status: 400 }
      );
    }

    const { error } = await client.from("user_profiles").upsert(
      {
        user_id: user.id,
        email: user.email,
        full_name: fullName,
        username: asString(body.username),
        headline: asString(body.headline),
        bio: asString(body.bio),
        location: asString(body.location),
        portfolio_url: asString(body.portfolioUrl),
        github_url: asString(body.githubUrl),
        linkedin_url: asString(body.linkedinUrl),
        is_public: typeof body.isPublic === "boolean" ? body.isPublic : true,
        is_open_to_collaboration:
          typeof body.isOpenToCollaboration === "boolean" ? body.isOpenToCollaboration : true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      if (isMissingTable(error.code, error.message)) {
        return NextResponse.json(
          { data: null, error: "Profile tables are not created yet. Run `0004_profile_and_hackathons.sql` in Supabase." },
          { status: 503 }
        );
      }
      return NextResponse.json({ data: null, error: "Unable to save profile details." }, { status: 500 });
    }

    return NextResponse.json({ data: { saved: true }, error: null }, { status: 200 });
  }

  if (section === "skills_interests") {
    const { error: parentErr } = await client.from("user_profiles").upsert(
      { user_id: user.id, email: user.email, full_name: user.fullName || user.email.split("@")[0] },
      { onConflict: "user_id" }
    );
    if (parentErr) {
      return NextResponse.json(
        {
          data: null,
          error: isMissingTable(parentErr.code, parentErr.message)
            ? "Profile tables are not created yet. Run `0004_profile_and_hackathons.sql` in Supabase."
            : "Unable to initialize profile record.",
        },
        { status: isMissingTable(parentErr.code, parentErr.message) ? 503 : 500 }
      );
    }

    const rawSkills = Array.isArray(body.skills) ? body.skills : [];
    const skills = rawSkills
      .map((s) => {
        const item = s as Record<string, unknown>;
        return {
          user_id: user.id,
          name: asString(item.name),
          category: (["language", "framework", "tool"].includes(asString(item.category))
            ? asString(item.category)
            : "language") as SkillCategory,
          level: (["Beginner", "Intermediate", "Advanced"].includes(asString(item.level))
            ? asString(item.level)
            : "Intermediate") as SkillLevel,
        };
      })
      .filter((s) => s.name.length > 0);

    const interests = asStringArray(body.interests).map((domain) => ({
      user_id: user.id,
      domain,
    }));

    const delSkills = await client.from("user_skills").delete().eq("user_id", user.id);
    if (delSkills.error) {
      return NextResponse.json({ data: null, error: "Failed to update technical skills." }, { status: 500 });
    }
    if (skills.length > 0) {
      const insSkills = await client.from("user_skills").insert(skills);
      if (insSkills.error) {
        return NextResponse.json({ data: null, error: "Failed to save technical skills." }, { status: 500 });
      }
    }

    const delInterests = await client.from("user_interests").delete().eq("user_id", user.id);
    if (delInterests.error) {
      return NextResponse.json({ data: null, error: "Failed to update interests." }, { status: 500 });
    }
    if (interests.length > 0) {
      const insInterests = await client.from("user_interests").insert(interests);
      if (insInterests.error) {
        return NextResponse.json({ data: null, error: "Failed to save interests." }, { status: 500 });
      }
    }

    return NextResponse.json({ data: { saved: true }, error: null }, { status: 200 });
  }

  if (section === "experience") {
    const { error } = await client.from("user_profiles").upsert(
      {
        user_id: user.id,
        email: user.email,
        full_name: user.fullName || user.email.split("@")[0],
        experience_level: asString(body.experienceLevel),
        previous_projects: asString(body.previousProjects),
        previous_hackathons: asString(body.previousHackathons),
        relevant_achievements: asString(body.relevantAchievements),
        college: asString(body.college),
        degree: asString(body.degree),
        graduation_year: asString(body.graduationYear),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      return NextResponse.json(
        {
          data: null,
          error: isMissingTable(error.code, error.message)
            ? "Profile tables are not created yet. Run `0004_profile_and_hackathons.sql` in Supabase."
            : "Unable to save experience & education.",
        },
        { status: isMissingTable(error.code, error.message) ? 503 : 500 }
      );
    }
    return NextResponse.json({ data: { saved: true }, error: null }, { status: 200 });
  }

  if (section === "collaboration") {
    const { error } = await client.from("user_profiles").upsert(
      {
        user_id: user.id,
        email: user.email,
        full_name: user.fullName || user.email.split("@")[0],
        is_open_to_collaboration:
          typeof body.isOpenToCollaboration === "boolean" ? body.isOpenToCollaboration : true,
        preferred_roles: asStringArray(body.preferredRoles),
        preferred_team_size: asString(body.preferredTeamSize),
        preferred_technologies: asStringArray(body.preferredTechnologies),
        preferred_domains: asStringArray(body.preferredDomains),
        availability: asString(body.availability),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      return NextResponse.json(
        {
          data: null,
          error: isMissingTable(error.code, error.message)
            ? "Profile tables are not created yet. Run `0004_profile_and_hackathons.sql` in Supabase."
            : "Unable to save collaboration preferences.",
        },
        { status: isMissingTable(error.code, error.message) ? 503 : 500 }
      );
    }
    return NextResponse.json({ data: { saved: true }, error: null }, { status: 200 });
  }

  return NextResponse.json({ data: null, error: "Unsupported profile update section." }, { status: 400 });
}
