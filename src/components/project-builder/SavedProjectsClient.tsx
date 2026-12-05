"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { GeneratedIdea, SavedIdeaRecord } from "@/lib/project-builder/idea-types";
import { saveIdeaHandoff } from "@/lib/project-builder/handoff";
import {
  deleteLocalIdea,
  readLocalSavedIdeas,
  updateLocalIdea,
} from "@/lib/project-builder/local-saved-ideas";
import { SavedIdeasList } from "./idea-generator/SavedIdeasList";
import { IdeaDetailModal } from "./idea-generator/IdeaDetailModal";
import { IdeaEditModal } from "./idea-generator/IdeaEditModal";

interface SavedProjectsClientProps {
  isAuthenticated: boolean;
  initialIdeas: SavedIdeaRecord[];
}

export function SavedProjectsClient({
  isAuthenticated,
  initialIdeas,
}: SavedProjectsClientProps) {
  const router = useRouter();
  const [ideas, setIdeas] = React.useState<SavedIdeaRecord[]>(initialIdeas);
  const [detailIdea, setDetailIdea] = React.useState<GeneratedIdea | null>(null);
  const [editingIdea, setEditingIdea] = React.useState<SavedIdeaRecord | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isAuthenticated) {
      setIdeas(readLocalSavedIdeas());
    }
  }, [isAuthenticated]);

  const handleHandoff = (
    idea: GeneratedIdea,
    target: "idea-analyzer" | "technical-blueprint"
  ) => {
    saveIdeaHandoff(idea, target);
    router.push(`/project-builder/${target}?from=saved-projects`);
  };

  const handleUpdate = async (updates: {
    id: string;
    title: string;
    tagline: string;
    problemStatement: string;
    proposedSolution: string;
    mvp: string;
  }) => {
    setIsUpdating(true);
    setErrorMessage(null);
    if (!isAuthenticated || updates.id.startsWith("local-")) {
      const updated = updateLocalIdea(updates);
      if (updated) {
        setIdeas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      }
      setEditingIdea(null);
      setIsUpdating(false);
      return;
    }

    try {
      const res = await fetch(`/api/project-builder/ideas/${encodeURIComponent(updates.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const json = (await res.json()) as { data: SavedIdeaRecord | null; error: string | null };
      if (!res.ok || !json.data) {
        setErrorMessage(json.error ?? "Failed to update saved idea.");
        return;
      }
      setIdeas((prev) => prev.map((item) => (item.id === json.data!.id ? json.data! : item)));
      setEditingIdea(null);
    } catch {
      setErrorMessage("Network error while updating saved idea.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setErrorMessage(null);
    if (!isAuthenticated || id.startsWith("local-")) {
      deleteLocalIdea(id);
      setIdeas((prev) => prev.filter((item) => item.id !== id));
      setDeletingId(null);
      return;
    }

    try {
      const res = await fetch(`/api/project-builder/ideas/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setErrorMessage("Failed to delete saved idea.");
        return;
      }
      setIdeas((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setErrorMessage("Network error while deleting saved idea.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <p role="alert" className="rounded-xl border border-rose-400/35 bg-rose-950/35 p-4 text-sm text-rose-200">
          {errorMessage}
        </p>
      )}

      <SavedIdeasList
        ideas={ideas}
        deletingId={deletingId}
        onView={(idea) => setDetailIdea(idea)}
        onEdit={(idea) => setEditingIdea(idea)}
        onDelete={handleDelete}
        onAnalyze={(idea) => handleHandoff(idea, "idea-analyzer")}
        onBlueprint={(idea) => handleHandoff(idea, "technical-blueprint")}
      />

      <IdeaDetailModal
        idea={detailIdea}
        isOpen={Boolean(detailIdea)}
        onOpenChange={(open) => {
          if (!open) setDetailIdea(null);
        }}
        isSaved
        onAnalyze={() => {
          if (detailIdea) handleHandoff(detailIdea, "idea-analyzer");
        }}
        onBlueprint={() => {
          if (detailIdea) handleHandoff(detailIdea, "technical-blueprint");
        }}
      />

      <IdeaEditModal
        idea={editingIdea}
        isOpen={Boolean(editingIdea)}
        isSaving={isUpdating}
        onOpenChange={(open) => {
          if (!open) setEditingIdea(null);
        }}
        onSubmit={handleUpdate}
      />
    </div>
  );
}
