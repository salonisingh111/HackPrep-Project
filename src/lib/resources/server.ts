import "server-only";
import { getDbClient } from "@/lib/notifications/server";
import { isMissingSchemaRelation } from "@/lib/settings/server";

export interface PublicResourceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  url: string;
}

export interface HackathonWinnerItem {
  id: string;
  hackathonName: string;
  year: number;
  projectName: string;
  problemStatement: string;
  techStack: string[];
  repoOrDemoUrl: string;
}

export interface ResourceBookmarkItem {
  id: string;
  resourceKey: string;
  title: string;
  category: string;
  url: string;
  notes: string;
}

export async function loadResourceHubData(userId: string): Promise<{
  resources: PublicResourceItem[];
  winners: HackathonWinnerItem[];
  bookmarks: ResourceBookmarkItem[];
  missingTables: string[];
}> {
  const client = getDbClient();
  if (!client) {
    return { resources: [], winners: [], bookmarks: [], missingTables: ["supabase_env_not_configured"] };
  }

  const missingTables: string[] = [];
  const [resRes, winRes, bmRes] = await Promise.all([
    client.from("public_resources").select("*").eq("is_verified", true).order("created_at", { ascending: false }),
    client.from("hackathon_winners").select("*").eq("is_verified", true).order("year", { ascending: false }).limit(12),
    client.from("resource_bookmarks").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);

  if (resRes.error && isMissingSchemaRelation(resRes.error.code, resRes.error.message)) missingTables.push("public_resources");
  if (winRes.error && isMissingSchemaRelation(winRes.error.code, winRes.error.message)) missingTables.push("hackathon_winners");
  if (bmRes.error && isMissingSchemaRelation(bmRes.error.code, bmRes.error.message)) missingTables.push("resource_bookmarks");

  return {
    resources: (Array.isArray(resRes.data) ? (resRes.data as Record<string, unknown>[]) : []).map((r) => ({
      id: String(r.id),
      title: String(r.title ?? ""),
      category: String(r.category ?? "General"),
      description: String(r.description ?? ""),
      url: String(r.url ?? ""),
    })),
    winners: (Array.isArray(winRes.data) ? (winRes.data as Record<string, unknown>[]) : []).map((w) => ({
      id: String(w.id),
      hackathonName: String(w.hackathon_name ?? ""),
      year: Number(w.year ?? 0),
      projectName: String(w.project_name ?? ""),
      problemStatement: String(w.problem_statement ?? ""),
      techStack: Array.isArray(w.tech_stack) ? w.tech_stack.map(String) : [],
      repoOrDemoUrl: String(w.repo_or_demo_url ?? w.source_url ?? ""),
    })),
    bookmarks: (Array.isArray(bmRes.data) ? (bmRes.data as Record<string, unknown>[]) : []).map((b) => ({
      id: String(b.id),
      resourceKey: String(b.resource_key ?? ""),
      title: String(b.title ?? ""),
      category: String(b.category ?? "General"),
      url: String(b.url ?? ""),
      notes: String(b.notes ?? ""),
    })),
    missingTables,
  };
}
