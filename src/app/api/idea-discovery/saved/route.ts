import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { DiscoveryIdeaSchema } from "@/lib/idea-discovery/schema";
import { loadSavedDiscoveryIdeas } from "@/lib/idea-discovery/server";
import { ensureUserProfile, getDbClient, notifySaveStateChange } from "@/lib/notifications/server";
import { ensureCentralProject, syncCentralProjectTitle } from "@/lib/projects/central";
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
    let existingProjectId = existing.project_id ? String(existing.project_id) : null;
    if (!existingProjectId) {
      const ensured = await ensureCentralProject({
        userId: user.id,
        userEmail: user.email,
        userName: user.fullName,
        savedIdeaId: String(existing.id),
        title: String(existing.custom_title || idea.title),
        domain,
        ideaSummary: idea.concept,
        problemStatement: idea.problem,
        proposedSolution: idea.solution,
        targetUsers: idea.targetUsers.join(", "),
        techStack: idea.techStack,
        status: existing.validator_id ? "Planning" : "Planning",
      });
      if (ensured.projectId) {
        existingProjectId = ensured.projectId;
        await client
          .from("saved_ideas")
          .update({ project_id: existingProjectId })
          .eq("id", String(existing.id))
          .eq("user_id", user.id);
      }
    }
    return NextResponse.json(
      {
        data: {
          alreadySaved: true,
          record: {
            id: String(existing.id),
            projectId: existingProjectId,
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

  const ensuredProject = await ensureCentralProject({
    userId: user.id,
    userEmail: user.email,
    userName: user.fullName,
    title: idea.title,
    domain,
    ideaSummary: idea.concept,
    problemStatement: idea.problem,
    proposedSolution: idea.solution,
    targetUsers: idea.targetUsers.join(", "),
    techStack: idea.techStack,
    status: "Planning",
  });
  const centralProjectId = ensuredProject.projectId;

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
      ...(centralProjectId ? { project_id: centralProjectId } : {}),
      domain,
      generated_idea_id: generatedIdeaId,
      status: "saved",
      feasibility: idea.feasibilitySummary,
      estimated_time: idea.estimatedTime,
      team_size: typeof body.teamSize === "string" ? body.teamSize.trim() : "",
    })
    .select("id, project_id, request_id, generated_idea_id, status, idea, created_at")
    .single();

  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    const fallback = await client
      .from("saved_ideas")
      .insert(insertBase)
      .select("id, request_id, idea, created_at")
      .single();
    saved = fallback.data
      ? { ...fallback.data, project_id: centralProjectId, generated_idea_id: null, status: "saved" }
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

  if (centralProjectId) {
    await ensureCentralProject({
      userId: user.id,
      userEmail: user.email,
      userName: user.fullName,
      existingProjectId: centralProjectId,
      savedIdeaId: String(saved.id),
      title: idea.title,
    });
  }

  await notifySaveStateChange({
    client,
    user,
    action: "saved",
    itemType: "Project Idea",
    itemTitle: idea.title,
    href: "/project-builder/idea-generator?tab=saved",
    entityType: "saved_idea",
    entityId: String(saved.id),
  });

  return NextResponse.json(
    {
      data: {
        alreadySaved: false,
        record: {
          id: String(saved.id),
          projectId: saved.project_id ? String(saved.project_id) : centralProjectId,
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

  let { data: updated, error } = await client
    .from("saved_ideas")
    .update({ custom_title: customTitle, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, custom_title, project_id")
    .maybeSingle();

  if (error && (error.code === "42703" || error.code === "PGRST204") && String(error.message).includes("project_id")) {
    const retry = await client
      .from("saved_ideas")
      .update({ custom_title: customTitle, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id, custom_title")
      .maybeSingle();
    updated = retry.data ? { ...retry.data, project_id: null } : null;
    error = retry.error;
  }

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

  if ((updated as { project_id?: string | null }).project_id) {
    await syncCentralProjectTitle(
      user.id,
      String((updated as { project_id?: string | null }).project_id),
      customTitle
    );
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
    .select("id, custom_title, title")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ data: null, error: "Failed to delete saved idea." }, { status: 500 });
  }
  if (!deleted) {
    return NextResponse.json({ data: null, error: "Saved idea not found." }, { status: 404 });
  }

  const deletedRow = deleted as { id: string; custom_title?: string | null; title?: string | null };
  await notifySaveStateChange({
    client,
    user,
    action: "unsaved",
    itemType: "Project Idea",
    itemTitle: String(deletedRow.custom_title || deletedRow.title || "Saved Idea"),
    href: "/project-builder/idea-generator?tab=saved",
    entityType: "saved_idea",
    entityId: String(deletedRow.id),
  });

  return NextResponse.json({ data: { deletedId: String(deletedRow.id) }, error: null }, { status: 200 });
}
