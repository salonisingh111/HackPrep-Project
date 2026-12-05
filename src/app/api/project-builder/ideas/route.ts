import { NextResponse, type NextRequest } from "next/server";
import type { GeneratedIdea, IdeaGeneratorInput } from "@/lib/project-builder/idea-types";
import {
  mapRowToSavedIdea,
  requireAuthenticatedSupabase,
  type DbSavedIdeaRow,
} from "@/lib/project-builder/saved-ideas-server";

export async function GET() {
  const auth = await requireAuthenticatedSupabase();
  if (!auth.supabase || !auth.user) {
    return NextResponse.json({ data: null, error: auth.error }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from("saved_ideas")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { data: null, error: "Failed to load your saved ideas from Supabase." },
      { status: 500 }
    );
  }

  const rows = (Array.isArray(data) ? data : []) as DbSavedIdeaRow[];
  return NextResponse.json({ data: rows.map(mapRowToSavedIdea), error: null }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const auth = await requireAuthenticatedSupabase();
  if (!auth.supabase || !auth.user) {
    return NextResponse.json({ data: null, error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { data: null, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ data: null, error: "Invalid payload." }, { status: 400 });
  }

  const payload = body as { idea?: Partial<GeneratedIdea>; requirements?: Partial<IdeaGeneratorInput> };
  const idea = payload.idea;
  if (
    !idea ||
    typeof idea.title !== "string" ||
    !idea.title.trim() ||
    typeof idea.problemStatement !== "string" ||
    typeof idea.proposedSolution !== "string"
  ) {
    return NextResponse.json(
      { data: null, error: "Idea title, problem statement, and proposed solution are required." },
      { status: 400 }
    );
  }

  const insertRecord = {
    user_id: auth.user.id,
    title: idea.title.trim(),
    tagline: (idea.tagline ?? "").trim(),
    problem_statement: idea.problemStatement.trim(),
    proposed_solution: idea.proposedSolution.trim(),
    description: (idea.description ?? idea.proposedSolution).trim(),
    target_users: (idea.targetUsers ?? "").trim(),
    why_useful: (idea.whyUseful ?? "").trim(),
    features: Array.isArray(idea.features) ? idea.features : [],
    tech_stack: Array.isArray(idea.techStack) ? idea.techStack : [],
    required_skills: Array.isArray(idea.requiredSkills) ? idea.requiredSkills : [],
    difficulty: (idea.difficulty ?? "Intermediate").trim(),
    estimated_scope: (idea.estimatedScope ?? "").trim(),
    mvp: (idea.mvp ?? "").trim(),
    technical_challenges: Array.isArray(idea.technicalChallenges) ? idea.technicalChallenges : [],
    future_improvements: Array.isArray(idea.futureImprovements) ? idea.futureImprovements : [],
    requirements: payload.requirements ?? {},
  };

  const { data, error } = await auth.supabase
    .from("saved_ideas")
    .insert(insertRecord)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { data: null, error: "Could not save idea to Supabase. Ensure migration 0002_saved_ideas.sql has been applied." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { data: mapRowToSavedIdea(data as DbSavedIdeaRow), error: null },
    { status: 201 }
  );
}
