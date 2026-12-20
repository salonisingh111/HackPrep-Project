import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ensureUserProfile, getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export type CentralProjectStatus =
  | "Planning"
  | "Team Formation"
  | "Development"
  | "Submission Ready"
  | "Completed";

export interface EnsureCentralProjectParams {
  userId: string;
  userEmail?: string;
  userName?: string;
  existingProjectId?: string | null;
  savedIdeaId?: string | null;
  validationId?: string | null;
  blueprintId?: string | null;
  title: string;
  domain?: string;
  ideaSummary?: string;
  problemStatement?: string;
  proposedSolution?: string;
  targetUsers?: string;
  techStack?: string[];
  status?: CentralProjectStatus;
}

function isMissingColumnError(code: string | undefined, message: string | undefined): boolean {
  const lower = (message ?? "").toLowerCase();
  return code === "42703" || code === "PGRST204" || (lower.includes("column") && lower.includes("does not exist"));
}

async function resolveExistingProjectId(
  client: SupabaseClient,
  params: EnsureCentralProjectParams
): Promise<string | null> {
  if (params.existingProjectId) {
    const { data } = await client
      .from("projects")
      .select("id")
      .eq("id", params.existingProjectId)
      .eq("owner_id", params.userId)
      .maybeSingle();
    if (data?.id) return String(data.id);
  }

  if (params.validationId) {
    const { data } = await client
      .from("project_validations")
      .select("project_id")
      .eq("id", params.validationId)
      .eq("user_id", params.userId)
      .maybeSingle();
    const pid = (data as { project_id?: string | null } | null)?.project_id;
    if (pid) return String(pid);
  }

  if (params.savedIdeaId) {
    const { data } = await client
      .from("saved_ideas")
      .select("project_id")
      .eq("id", params.savedIdeaId)
      .eq("user_id", params.userId)
      .maybeSingle();
    const pid = (data as { project_id?: string | null } | null)?.project_id;
    if (pid) return String(pid);
  }

  if (params.blueprintId) {
    const { data } = await client
      .from("project_blueprints")
      .select("linked_project_id")
      .eq("id", params.blueprintId)
      .eq("user_id", params.userId)
      .maybeSingle();
    const pid = (data as { linked_project_id?: string | null } | null)?.linked_project_id;
    if (pid) return String(pid);
  }

  return null;
}

/**
 * Ensures one canonical row in `public.projects` per user project and updates
 * its metadata across Idea Discovery, Validator, Blueprint, and Workspace.
 */
export async function ensureCentralProject(
  params: EnsureCentralProjectParams
): Promise<{ projectId: string | null; error: string | null }> {
  const client = getDbClient();
  if (!client) return { projectId: null, error: "Supabase client unavailable." };

  const profileOk = await ensureUserProfile(client, {
    id: params.userId,
    email: params.userEmail,
    fullName: params.userName,
  });
  if (!profileOk) {
    return { projectId: null, error: "Could not verify user_profiles table in Supabase." };
  }

  const nowIso = new Date().toISOString();
  const cleanTitle = params.title.trim().slice(0, 120) || "Untitled Project";
  const resolvedId = await resolveExistingProjectId(client, params);

  const extendedFields: Record<string, unknown> = {
    title: cleanTitle,
    updated_at: nowIso,
  };
  if (params.ideaSummary !== undefined) extendedFields.idea_summary = params.ideaSummary.slice(0, 500);
  if (params.techStack) extendedFields.tech_stack = params.techStack;
  if (params.status) extendedFields.status = params.status;
  if (params.domain !== undefined) extendedFields.domain = params.domain.slice(0, 80);
  if (params.problemStatement !== undefined) extendedFields.problem_statement = params.problemStatement.slice(0, 2000);
  if (params.proposedSolution !== undefined) extendedFields.proposed_solution = params.proposedSolution.slice(0, 2000);
  if (params.targetUsers !== undefined) extendedFields.target_users = params.targetUsers.slice(0, 240);
  if (params.savedIdeaId) extendedFields.saved_idea_id = params.savedIdeaId;
  if (params.validationId) extendedFields.source_validation_id = params.validationId;
  if (params.blueprintId) extendedFields.source_blueprint_id = params.blueprintId;

  const baseFields: Record<string, unknown> = {
    title: cleanTitle,
    updated_at: nowIso,
  };
  if (params.ideaSummary !== undefined) baseFields.idea_summary = params.ideaSummary.slice(0, 500);
  if (params.techStack) baseFields.tech_stack = params.techStack;
  if (params.status) baseFields.status = params.status;
  if (params.blueprintId) baseFields.source_blueprint_id = params.blueprintId;

  if (resolvedId) {
    let { error } = await client
      .from("projects")
      .update(extendedFields)
      .eq("id", resolvedId)
      .eq("owner_id", params.userId);

    if (error && isMissingColumnError(error.code, error.message)) {
      const retry = await client
        .from("projects")
        .update(baseFields)
        .eq("id", resolvedId)
        .eq("owner_id", params.userId);
      error = retry.error;
    }

    if (error) return { projectId: null, error: error.message };
    return { projectId: resolvedId, error: null };
  }

  let insertRes = await client
    .from("projects")
    .insert({ owner_id: params.userId, ...extendedFields, status: params.status ?? "Planning" })
    .select("id")
    .single();

  if (insertRes.error && isMissingColumnError(insertRes.error.code, insertRes.error.message)) {
    insertRes = await client
      .from("projects")
      .insert({ owner_id: params.userId, ...baseFields, status: params.status ?? "Planning" })
      .select("id")
      .single();
  }

  if (insertRes.error || !insertRes.data) {
    if (insertRes.error && isMissingSchemaRelation(insertRes.error.code, insertRes.error.message)) {
      return { projectId: null, error: "Supabase table `projects` is not created yet." };
    }
    return { projectId: null, error: insertRes.error?.message ?? "Unable to create central project record." };
  }

  return { projectId: String((insertRes.data as { id: string }).id), error: null };
}

/** Keeps the canonical project title synchronized when renamed in Idea Discovery or Validator. */
export async function syncCentralProjectTitle(
  userId: string,
  projectId: string | null | undefined,
  title: string
): Promise<void> {
  if (!projectId || title.trim().length < 2) return;
  const client = getDbClient();
  if (!client) return;

  await client
    .from("projects")
    .update({ title: title.trim().slice(0, 120), updated_at: new Date().toISOString() })
    .eq("id", projectId)
    .eq("owner_id", userId);
}
