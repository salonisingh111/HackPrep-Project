"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";

export function useSavedDiscoveryIdeas(
  records: SavedDiscoveryIdeaRecord[],
  onDelete: (id: string) => Promise<boolean>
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

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      const diffOk = difficultyFilter === "All" || rec.idea.difficulty === difficultyFilter;
      const haystack = `${rec.customTitle ?? ""} ${rec.idea.title} ${rec.idea.concept} ${rec.domain} ${rec.idea.techStack.join(" ")}`.toLowerCase();
      return diffOk && (!q || haystack.includes(q));
    });
  }, [records, searchQuery, difficultyFilter]);

  const comparedIdeas = records.filter((r) => comparedIds.includes(r.id)).map((r) => r.idea);

  const toggleCompare = (id: string) => {
    setComparedIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur.slice(-2), id]));
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const ok = await onDelete(deleteTarget.id);
    setIsDeleting(false);
    if (ok) {
      setComparedIds((cur) => cur.filter((id) => id !== deleteTarget.id));
      setDeleteTarget(null);
    } else {
      setActionError("Unable to delete saved idea. Please retry.");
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
    toggleCompare,
    confirmDelete,
    createWorkspace,
  };
}
