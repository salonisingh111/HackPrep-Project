import "server-only";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import type { IdeaGeneratorInput, SavedIdeaRecord } from "./idea-types";

export interface DbSavedIdeaRow {
  id: string;
  user_id: string;
  title: string;
  tagline: string;
  problem_statement: string;
  proposed_solution: string;
  description: string;
  target_users: string;
  why_useful: string;
  features: string[];
  tech_stack: string[];
  required_skills: string[];
  difficulty: string;
  estimated_scope: string;
  mvp: string;
  technical_challenges: string[];
  future_improvements: string[];
  requirements: Partial<IdeaGeneratorInput> | null;
  created_at: string;
  updated_at: string;
}

export function mapRowToSavedIdea(row: DbSavedIdeaRow): SavedIdeaRecord {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    tagline: row.tagline,
    problemStatement: row.problem_statement,
    proposedSolution: row.proposed_solution,
    description: row.description,
    targetUsers: row.target_users,
    whyUseful: row.why_useful ?? "",
    features: Array.isArray(row.features) ? row.features : [],
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    requiredSkills: Array.isArray(row.required_skills) ? row.required_skills : [],
    difficulty: row.difficulty,
    estimatedScope: row.estimated_scope ?? "",
    mvp: row.mvp,
    technicalChallenges: Array.isArray(row.technical_challenges)
      ? row.technical_challenges
      : [],
    futureImprovements: Array.isArray(row.future_improvements) ? row.future_improvements : [],
    requirements: row.requirements ?? {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function requireAuthenticatedSupabase() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      supabase: null,
      user: null,
      status: 401 as const,
      error: "Authentication required. Please log in to generate or save ideas.",
    };
  }

  const supabase = getDbClient();
  if (!supabase) {
    return {
      supabase: null,
      user: null,
      status: 503 as const,
      error: "Supabase is not configured in this environment.",
    };
  }

  await ensureUserProfile(supabase, user);
  return { supabase, user, status: 200 as const, error: null };
}

export async function loadSavedIdeasForUser(userId: string): Promise<SavedIdeaRecord[]> {
  const client = getDbClient();
  if (!client) return [];
  const { data, error } = await client
    .from("saved_ideas")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return (data as DbSavedIdeaRow[]).map(mapRowToSavedIdea);
}
