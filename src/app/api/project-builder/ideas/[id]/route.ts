import { NextResponse, type NextRequest } from "next/server";
import {
  mapRowToSavedIdea,
  requireAuthenticatedSupabase,
  type DbSavedIdeaRow,
} from "@/lib/project-builder/saved-ideas-server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAuthenticatedSupabase();
  if (!auth.supabase || !auth.user) {
    return NextResponse.json({ data: null, error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ data: null, error: "Idea ID is required." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ data: null, error: "Invalid update payload." }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof record.title === "string" && record.title.trim()) {
    updates.title = record.title.trim();
  }
  if (typeof record.tagline === "string") {
    updates.tagline = record.tagline.trim();
  }
  if (typeof record.problemStatement === "string" && record.problemStatement.trim()) {
    updates.problem_statement = record.problemStatement.trim();
  }
  if (typeof record.proposedSolution === "string" && record.proposedSolution.trim()) {
    updates.proposed_solution = record.proposedSolution.trim();
  }
  if (typeof record.mvp === "string") {
    updates.mvp = record.mvp.trim();
  }

  const { data, error } = await auth.supabase
    .from("saved_ideas")
    .update(updates)
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { data: null, error: "Saved idea not found or could not be updated." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { data: mapRowToSavedIdea(data as DbSavedIdeaRow), error: null },
    { status: 200 }
  );
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const auth = await requireAuthenticatedSupabase();
  if (!auth.supabase || !auth.user) {
    return NextResponse.json({ data: null, error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ data: null, error: "Idea ID is required." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("saved_ideas")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id);

  if (error) {
    return NextResponse.json(
      { data: null, error: "Failed to delete saved idea." },
      { status: 500 }
    );
  }

  return NextResponse.json({ data: { deletedId: id }, error: null }, { status: 200 });
}
