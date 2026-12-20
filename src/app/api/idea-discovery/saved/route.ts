import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { DiscoveryIdeaSchema } from "@/lib/idea-discovery/schema";
import { loadSavedDiscoveryIdeas } from "@/lib/idea-discovery/server";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const result = await loadSavedDiscoveryIdeas(user.id);
  return NextResponse.json({ data: result, error: null }, { status: 200 });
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
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedIdea = DiscoveryIdeaSchema.safeParse(body.idea);
  if (!parsedIdea.success) {
    return NextResponse.json(
      { data: null, error: parsedIdea.error.issues[0]?.message ?? "Invalid idea payload." },
      { status: 400 }
    );
  }

  const requestId =
    typeof body.requestId === "string" && body.requestId.trim() ? body.requestId.trim() : null;
  const generatedIdeaId =
    typeof body.generatedIdeaId === "string" && body.generatedIdeaId.trim()
      ? body.generatedIdeaId.trim()
      : parsedIdea.data.generatedIdeaId ?? null;
  const domain =
    typeof body.domain === "string" && body.domain.trim()
      ? body.domain.trim()
      : parsedIdea.data.domain ?? "";
  const idea = { ...parsedIdea.data, ...(domain ? { domain } : {}) };

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: userSavedRows, error: dupCheckError } = await client
    .from("saved_ideas")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  if (dupCheckError && isMissingSchemaRelation(dupCheckError.code, dupCheckError.message)) {
    return NextResponse.json(
      {
        data: null,
        error:
          "Supabase database tables are not created yet. Open Supabase SQL Editor and run supabase/FULL_SETUP_SQL_EDITOR.sql.",
      },
      { status: 503 }
    );
  }
  if (dupCheckError) {
    return NextResponse.json(
      { data: null, error: `Unable to query saved_ideas: ${dupCheckError.message}` },
      { status: 500 }
    );
  }

  const profileOk = await ensureUserProfile(client, user);
  if (!profileOk) {
    return NextResponse.json(
      {
        data: null,
        error: "Could not verify user_profiles record in Supabase. Run supabase/FULL_SETUP_SQL_EDITOR.sql first.",
      },
      { status: 503 }
    );
  }

  const normalizedTitle = idea.title.trim().toLowerCase();
  const existing = (Array.isArray(userSavedRows) ? userSavedRows : []).find((r) => {
    const rec = r as Record<string, unknown>;
    if (generatedIdeaId && rec.generated_idea_id && String(rec.generated_idea_id) === generatedIdeaId) {
      return true;
    }
    const rowTitle = String(rec.title ?? (rec.idea as { title?: string } | null)?.title ?? "")
      .trim()
      .toLowerCase();
    return rowTitle === normalizedTitle;
  }) as Record<string, unknown> | undefined;

  if (existing) {
    return NextResponse.json(
      {
        data: {
          alreadySaved: true,
          record: {
            id: String(existing.id),
            requestId: existing.request_id ? String(existing.request_id) : null,
            generatedIdeaId: existing.generated_idea_id ? String(existing.generated_idea_id) : null,
            customTitle:
              typeof existing.custom_title === "string" && existing.custom_title.trim()
                ? existing.custom_title.trim()
                : null,
            domain: String(existing.domain ?? domain),
            validatorId: existing.validator_id ? String(existing.validator_id) : null,
            status:
              existing.status === "validated" || existing.status === "archived"
                ? existing.status
                : "saved",
            idea: (existing.idea as typeof idea) ?? idea,
            createdAt: String(existing.created_at),
          },
        },
        error: null,
      },
      { status: 200 }
    );
  }

  const insertBase = {
    user_id: user.id,
    request_id: requestId,
    idea,
    title: idea.title,
    tagline: idea.concept,
    problem_statement: idea.problem,
    proposed_solution: idea.solution,
    description: idea.concept,
    target_users: idea.targetUsers.join(", "),
    why_useful: idea.uniqueValue,
    features: idea.keyFeatures,
    tech_stack: idea.techStack,
    required_skills: idea.requiredSkills,
    difficulty: idea.difficulty,
    estimated_scope: idea.scope,
    mvp: idea.mvpRecommendation,
    technical_challenges: idea.technicalChallenges,
    future_improvements: idea.optionalFeatures,
    requirements: { relevanceReason: idea.relevanceReason },
  };

  let { data: saved, error } = await client
    .from("saved_ideas")
    .insert({
      ...insertBase,
      domain,
      generated_idea_id: generatedIdeaId,
      status: "saved",
      feasibility: idea.feasibilitySummary,
      estimated_time: idea.estimatedTime,
      team_size: typeof body.teamSize === "string" ? body.teamSize.trim() : "",
    })
    .select("id, request_id, generated_idea_id, status, idea, created_at")
    .single();

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const fallback = await client
      .from("saved_ideas")
      .insert(insertBase)
      .select("id, request_id, idea, created_at")
      .single();
    saved = fallback.data
      ? { ...fallback.data, generated_idea_id: null, status: "saved" }
      : null;
    error = fallback.error;
  }

  if (error || !saved) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        {
          data: null,
          error:
            "Supabase database tables are not created yet. Open Supabase SQL Editor and run supabase/FULL_SETUP_SQL_EDITOR.sql.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { data: null, error: error?.message ? `Save failed: ${error.message}` : "Failed to save idea to Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      data: {
        alreadySaved: false,
        record: {
          id: String(saved.id),
          requestId: saved.request_id ? String(saved.request_id) : null,
          generatedIdeaId: saved.generated_idea_id ? String(saved.generated_idea_id) : generatedIdeaId,
          customTitle: null,
          domain,
          validatorId: null,
          status: "saved",
          idea,
          createdAt: String(saved.created_at),
        },
      },
      error: null,
    },
    { status: 201 }
  );
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: { id?: unknown; customTitle?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; customTitle?: unknown };
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const customTitle = typeof body.customTitle === "string" ? body.customTitle.trim() : "";
  if (!id || customTitle.length < 2 || customTitle.length > 120) {
    return NextResponse.json(
      { data: null, error: "Valid saved idea ID and title (2–120 chars) are required." },
      { status: 400 }
    );
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: updated, error } = await client
    .from("saved_ideas")
    .update({ custom_title: customTitle, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, custom_title")
    .maybeSingle();

  if (error) {
    if (error.code === "42703" || error.code === "PGRST204") {
      return NextResponse.json(
        { data: null, error: "Run migration 0009_idea_discovery_enhancements.sql to enable idea renaming." },
        { status: 503 }
      );
    }
    return NextResponse.json({ data: null, error: "Failed to rename saved idea." }, { status: 500 });
  }

  if (!updated) {
    return NextResponse.json({ data: null, error: "Saved idea not found." }, { status: 404 });
  }

  return NextResponse.json(
    { data: { id: String(updated.id), customTitle: String(updated.custom_title ?? customTitle) }, error: null },
    { status: 200 }
  );
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ data: null, error: "Saved idea ID is required." }, { status: 400 });
  }

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: deleted, error } = await client
    .from("saved_ideas")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ data: null, error: "Failed to delete saved idea." }, { status: 500 });
  }
  if (!deleted) {
    return NextResponse.json({ data: null, error: "Saved idea not found." }, { status: 404 });
  }

  return NextResponse.json({ data: { deletedId: String(deleted.id) }, error: null }, { status: 200 });
}
