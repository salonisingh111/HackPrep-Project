"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";

export type SavedMutationResult = { ok: boolean; error?: string };

export function useSavedDiscoveryIdeas(
  records: SavedDiscoveryIdeaRecord[],
  onDelete: (id: string) => Promise<SavedMutationResult>
) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [difficultyFilter, setDifficultyFilter] = React.useState("All");
  const [comparedIds, setComparedIds] = React.useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = React.useState(false);
  const [detailRecord, setDetailRecord] = React.useState<SavedDiscoveryIdeaRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<SavedDiscoveryIdeaRecord | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [creatingWorkspaceId, setCreatingWorkspaceId] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);

  React.useEffect(() => {
    let isCancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/idea-discovery/compare");
        if (!res.ok) return;
        const json = (await res.json()) as {
          data?: { sourceType?: string; ideaIds?: string[] };
        };
        if (!isCancelled && json.data?.sourceType === "saved" && Array.isArray(json.data.ideaIds)) {
          setComparedIds(json.data.ideaIds);
        }
      } catch {
        // Ignore offline comparison fetch.
      }
    })();
    return () => {
      isCancelled = true;
    };
  }, []);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      const diffOk = difficultyFilter === "All" || rec.idea.difficulty === difficultyFilter;
      const haystack = `${rec.customTitle ?? ""} ${rec.idea.title} ${rec.idea.problem} ${rec.idea.solution} ${rec.idea.concept} ${rec.domain} ${rec.idea.techStack.join(" ")}`.toLowerCase();
      return diffOk && (!q || haystack.includes(q));
    });
  }, [records, searchQuery, difficultyFilter]);

  const comparedIdeas = records.filter((r) => comparedIds.includes(r.id)).map((r) => r.idea);

  const toggleCompare = (id: string) => {
    const nextIds = comparedIds.includes(id)
      ? comparedIds.filter((x) => x !== id)
      : [...comparedIds.slice(-2), id];
    setComparedIds(nextIds);
    const snapshot = records.filter((r) => nextIds.includes(r.id)).map((r) => r.idea);
    void fetch("/api/idea-discovery/compare", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceType: "saved", ideaIds: nextIds, ideasSnapshot: snapshot }),
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    setActionSuccess(null);
    setIsDeleting(true);
    const res = await onDelete(deleteTarget.id);
    setIsDeleting(false);
    if (res.ok) {
      const deletedTitle = deleteTarget.customTitle || deleteTarget.idea.title;
      setComparedIds((cur) => cur.filter((id) => id !== deleteTarget.id));
      setDeleteTarget(null);
      setActionSuccess(`Deleted "${deletedTitle}" from Supabase.`);
    } else {
      setActionError(res.error ?? "Unable to delete saved idea. Please retry.");
    }
  };

  const createWorkspace = async (rec: SavedDiscoveryIdeaRecord) => {
    setCreatingWorkspaceId(rec.id);
    setActionError(null);
    try {
      const res = await fetch("/api/workspace/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: rec.projectId ?? null,
          savedIdeaId: rec.id,
          title: rec.customTitle || rec.idea.title,
          ideaSummary: `${rec.idea.concept}\n\nProblem: ${rec.idea.problem}\nSolution: ${rec.idea.solution}`,
        }),
      });
      const json = (await res.json()) as { data: { projectId?: string } | null; error: string | null };
      if (!res.ok || !json.data?.projectId) {
        setActionError(json.error ?? "Unable to create workspace project.");
        return;
      }
      router.push(`/project-workspace?projectId=${encodeURIComponent(json.data.projectId)}`);
    } catch {
      setActionError("Network error while creating workspace project.");
    } finally {
      setCreatingWorkspaceId(null);
    }
  };

  return {
    router,
    searchQuery,
    setSearchQuery,
    difficultyFilter,
    setDifficultyFilter,
    filtered,
    comparedIds,
    comparedIdeas,
    isCompareOpen,
    setIsCompareOpen,
    detailRecord,
    setDetailRecord,
    deleteTarget,
    setDeleteTarget,
    isDeleting,
    creatingWorkspaceId,
    actionError,
    setActionError,
    actionSuccess,
    setActionSuccess,
    toggleCompare,
    confirmDelete,
    createWorkspace,
  };
}
