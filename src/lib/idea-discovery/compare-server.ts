import "server-only";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";
import type { DiscoveryIdea } from "./types";

export interface SavedComparisonState {
  sourceType: "generated" | "saved";
  ideaIds: string[];
  ideasSnapshot: DiscoveryIdea[];
  updatedAt: string | null;
  missingTable?: boolean;
}

export async function loadIdeaComparison(userId: string): Promise<SavedComparisonState> {
  const client = getDbClient();
  if (!client) {
    return { sourceType: "generated", ideaIds: [], ideasSnapshot: [], updatedAt: null };
  }

  const { data, error } = await client
    .from("idea_comparisons")
    .select("source_type, idea_ids, ideas_snapshot, updated_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return {
      sourceType: "generated",
      ideaIds: [],
      ideasSnapshot: [],
      updatedAt: null,
      missingTable: isMissingSchemaRelation(error.code, error.message),
    };
  }

  if (!data) {
    return { sourceType: "generated", ideaIds: [], ideasSnapshot: [], updatedAt: null };
  }

  const row = data as Record<string, unknown>;
  return {
    sourceType: row.source_type === "saved" ? "saved" : "generated",
    ideaIds: Array.isArray(row.idea_ids) ? row.idea_ids.map(String) : [],
    ideasSnapshot: Array.isArray(row.ideas_snapshot) ? (row.ideas_snapshot as DiscoveryIdea[]) : [],
    updatedAt: row.updated_at ? String(row.updated_at) : null,
  };
}

export async function saveIdeaComparison(params: {
  user: { id: string; email: string; fullName: string };
  sourceType: "generated" | "saved";
  ideaIds: string[];
  ideasSnapshot: DiscoveryIdea[];
}): Promise<{ saved: boolean; missingTable?: boolean; error?: string }> {
  const client = getDbClient();
  if (!client) {
    return { saved: false, missingTable: true, error: "Supabase is not configured." };
  }

  await ensureUserProfile(client, params.user);
  const updatedAt = new Date().toISOString();
  const { error } = await client.from("idea_comparisons").upsert(
    {
      user_id: params.user.id,
      source_type: params.sourceType,
      idea_ids: params.ideaIds.slice(0, 3),
      ideas_snapshot: params.ideasSnapshot.slice(0, 3),
      updated_at: updatedAt,
    },
    { onConflict: "user_id" }
  );

  if (error) {
    if (isMissingSchemaRelation(error.code, error.message)) {
      return { saved: false, missingTable: true };
    }
    return { saved: false, error: "Failed to save comparison selection." };
  }
  return { saved: true };
}

export async function clearIdeaComparison(userId: string): Promise<{ cleared: boolean; error?: string }> {
  const client = getDbClient();
  if (!client) return { cleared: true };
  const { error } = await client.from("idea_comparisons").delete().eq("user_id", userId);
  if (error && !isMissingSchemaRelation(error.code, error.message)) {
    return { cleared: false, error: "Failed to clear comparison selection." };
  }
  return { cleared: true };
}
