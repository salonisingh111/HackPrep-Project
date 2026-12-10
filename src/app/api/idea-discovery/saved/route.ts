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
  const idea = parsedIdea.data;

  const client = getDbClient();
  if (!client) {
    return NextResponse.json({ data: null, error: "Supabase is not configured." }, { status: 503 });
  }

  await ensureUserProfile(client, user);

  const { data: saved, error } = await client
    .from("saved_ideas")
    .insert({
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
      required_skills: idea.techStack,
      difficulty: idea.difficulty,
      estimated_scope: idea.scope,
      mvp: idea.solution,
      technical_challenges: idea.technicalChallenges,
      future_improvements: idea.optionalFeatures,
      requirements: { relevanceReason: idea.relevanceReason },
    })
    .select("id, request_id, idea, created_at")
    .single();

  if (error || !saved) {
    if (error && isMissingSchemaRelation(error.code, error.message)) {
      return NextResponse.json(
        { data: null, error: "Run migration 0007_idea_discovery_tables.sql in Supabase SQL Editor first." },
        { status: 503 }
      );
    }
    return NextResponse.json({ data: null, error: "Failed to save idea to Supabase." }, { status: 500 });
  }

  return NextResponse.json(
    {
      data: {
        record: {
          id: String(saved.id),
          requestId: saved.request_id ? String(saved.request_id) : null,
          idea,
          createdAt: String(saved.created_at),
        },
      },
      error: null,
    },
    { status: 201 }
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
