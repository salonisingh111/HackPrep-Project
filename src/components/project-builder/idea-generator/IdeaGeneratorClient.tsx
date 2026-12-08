"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import {
  validateIdeaInput,
  type GeneratedIdea,
  type IdeaGeneratorInput,
  type SavedIdeaRecord,
} from "@/lib/project-builder/idea-types";
import { saveIdeaHandoff } from "@/lib/project-builder/handoff";
import {
  deleteLocalIdea,
  readLocalSavedIdeas,
  saveLocalIdea,
  updateLocalIdea,
} from "@/lib/project-builder/local-saved-ideas";
import { Button } from "@/components/ui/button";
import { IdeaGeneratorForm } from "./IdeaGeneratorForm";
import { OutputGuidePanel } from "./OutputGuidePanel";
import { IdeaCard } from "./IdeaCard";
import { IdeaDetailModal } from "./IdeaDetailModal";
import { SavedIdeasList } from "./SavedIdeasList";
import { IdeaEditModal } from "./IdeaEditModal";

const DRAFT_STORAGE_KEY = "hackprep_idea_generator_draft_v1";

const DEFAULT_INPUT: IdeaGeneratorInput = {
  interests: [],
  skills: [],
  preferredTech: [],
  duration: "48 hours",
  teamSize: "3 Members",
  difficulty: "Intermediate",
  themeOrGoal: "",
  ideaCount: 5,
};

interface IdeaGeneratorClientProps {
  isAuthenticated: boolean;
  initialSavedIdeas: SavedIdeaRecord[];
  initialDefaults?: Partial<IdeaGeneratorInput>;
}

export function IdeaGeneratorClient({
  isAuthenticated,
  initialSavedIdeas,
  initialDefaults,
}: IdeaGeneratorClientProps) {
  const router = useRouter();
  const baseDefaults = React.useMemo<IdeaGeneratorInput>(
    () => ({ ...DEFAULT_INPUT, ...initialDefaults }),
    [initialDefaults]
  );
  const [formInput, setFormInput] = React.useState<IdeaGeneratorInput>(baseDefaults);
  const [generatedIdeas, setGeneratedIdeas] = React.useState<GeneratedIdea[]>([]);
  const [savedIdeas, setSavedIdeas] = React.useState<SavedIdeaRecord[]>(initialSavedIdeas);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [loadingStageText, setLoadingStageText] = React.useState(
    "Analyzing your requirements..."
  );
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [savingTitle, setSavingTitle] = React.useState<string | null>(null);
  const [similarTitle, setSimilarTitle] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [detailIdea, setDetailIdea] = React.useState<GeneratedIdea | null>(null);
  const [editingIdea, setEditingIdea] = React.useState<SavedIdeaRecord | null>(null);
  const [isUpdatingIdea, setIsUpdatingIdea] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<IdeaGeneratorInput>;
        setFormInput({
          ...baseDefaults,
          ...parsed,
          interests: parsed.interests?.length ? parsed.interests : baseDefaults.interests,
          skills: parsed.skills?.length ? parsed.skills : baseDefaults.skills,
          preferredTech: parsed.preferredTech?.length
            ? parsed.preferredTech
            : baseDefaults.preferredTech,
        });
      }
    } catch {
      // Ignore storage errors.
    }
    if (!isAuthenticated) {
      setSavedIdeas(readLocalSavedIdeas());
    }
  }, [isAuthenticated, baseDefaults]);

  const updateFormInput = (next: IdeaGeneratorInput) => {
    setFormInput(next);
    setValidationError(null);
    try {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  };

  React.useEffect(() => {
    if (!isGenerating) return;
    setLoadingStageText("Analyzing your requirements...");
    const timer = window.setTimeout(() => {
      setLoadingStageText("Generating personalized project ideas...");
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [isGenerating]);

  const handleGenerate = async (countOverride?: 1) => {
    if (isGenerating) return;
    setApiError(null);

    const payload: IdeaGeneratorInput = countOverride
      ? {
          ...formInput,
          ideaCount: 1,
          existingTitles: generatedIdeas.map((item) => item.title),
        }
      : formInput;

    const validated = validateIdeaInput(payload);
    if (validated.error !== null) {
      setValidationError(validated.error);
      return;
    }

    setValidationError(null);
    setIsGenerating(true);

    try {
      const res = await fetch("/api/project-builder/ideas/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.data),
      });

      const json = (await res.json()) as {
        data: { ideas: GeneratedIdea[] } | null;
        error: string | null;
      };

      if (!res.ok || !json.data) {
        setApiError(json.error ?? "Unable to generate ideas right now.");
        return;
      }

      if (countOverride === 1) {
        setGeneratedIdeas((prev) => [...json.data!.ideas, ...prev]);
      } else {
        setGeneratedIdeas(json.data.ideas);
      }
    } catch {
      setApiError("Network failure while contacting the idea generator API. Your form inputs are preserved.");
    } finally {
      setIsGenerating(false);
      setSimilarTitle(null);
    }
  };

  const handleSaveIdea = async (idea: GeneratedIdea) => {
    setApiError(null);
    setSavingTitle(idea.title);

    if (!isAuthenticated) {
      const saved = saveLocalIdea(idea, formInput);
      setSavedIdeas((prev) => [saved, ...prev]);
      setSavingTitle(null);
      return;
    }

    try {
      const res = await fetch("/api/project-builder/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, requirements: formInput }),
      });
      const json = (await res.json()) as { data: SavedIdeaRecord | null; error: string | null };

      if (!res.ok || !json.data) {
        setApiError(json.error ?? "Failed to save idea to Supabase.");
        return;
      }
      setSavedIdeas((prev) => [json.data!, ...prev]);
    } catch {
      setApiError("Network error while saving idea.");
    } finally {
      setSavingTitle(null);
    }
  };

  const handleUpdateIdea = async (updates: {
    id: string;
    title: string;
    tagline: string;
    problemStatement: string;
    proposedSolution: string;
    mvp: string;
  }) => {
    setIsUpdatingIdea(true);
    if (!isAuthenticated || updates.id.startsWith("local-")) {
      const updated = updateLocalIdea(updates);
      if (updated) {
        setSavedIdeas((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }
      setEditingIdea(null);
      setIsUpdatingIdea(false);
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
        setApiError(json.error ?? "Failed to update saved idea.");
        return;
      }
      setSavedIdeas((prev) =>
        prev.map((item) => (item.id === json.data!.id ? json.data! : item))
      );
      setEditingIdea(null);
    } catch {
      setApiError("Network error while updating saved idea.");
    } finally {
      setIsUpdatingIdea(false);
    }
  };

  const handleDeleteIdea = async (id: string) => {
    setDeletingId(id);
    setApiError(null);
    if (!isAuthenticated || id.startsWith("local-")) {
      deleteLocalIdea(id);
      setSavedIdeas((prev) => prev.filter((item) => item.id !== id));
      setDeletingId(null);
      return;
    }

    try {
      const res = await fetch(`/api/project-builder/ideas/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { error: string | null };
        setApiError(json.error ?? "Failed to delete saved idea.");
        return;
      }
      setSavedIdeas((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setApiError("Network error while deleting saved idea.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleHandoff = (
    idea: GeneratedIdea,
    target: "idea-analyzer" | "technical-blueprint"
  ) => {
    saveIdeaHandoff(idea, target);
    router.push(`/project-builder/${target}?from=idea-generator`);
  };

  const isIdeaSaved = (title: string) =>
    savedIdeas.some((saved) => saved.title.toLowerCase() === title.toLowerCase());

  return (
    <div className="space-y-12">
      {/* Two-column reference workspace layout */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div id="idea-generator-form" className="lg:col-span-8">
          <IdeaGeneratorForm
            value={formInput}
            onChange={updateFormInput}
            onSubmit={() => handleGenerate()}
            isGenerating={isGenerating}
            validationError={validationError}
          />
        </div>

        <div className="lg:col-span-4">
          <OutputGuidePanel
            isGenerating={isGenerating}
            loadingStageText={loadingStageText}
            apiError={apiError}
            generatedCount={generatedIdeas.length}
            onGenerateAgain={() => handleGenerate()}
          />
        </div>
      </div>

      {/* Generated Ideas Results */}
      {generatedIdeas.length > 0 && (
        <section aria-labelledby="generated-results-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6">
            <div className="space-y-1">
              <h2 id="generated-results-heading" className="text-2xl font-bold text-text-main">
                Your Project Ideas ({generatedIdeas.length})
              </h2>
              <p className="text-sm text-text-secondary">
                Interests: {formInput.interests.join(", ")} · Skills: {formInput.skills.join(", ")} ·{" "}
                {formInput.duration} · {formInput.teamSize} · {formInput.difficulty}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  document
                    .getElementById("idea-generator-form")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <SlidersHorizontal className="h-4 w-4" />
                Edit Requirements
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isGenerating}
                onClick={() => handleGenerate()}
              >
                <RefreshCw className="h-4 w-4" />
                Generate Again
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {generatedIdeas.map((idea) => (
              <IdeaCard
                key={idea.title}
                idea={idea}
                isSaved={isIdeaSaved(idea.title)}
                isSaving={savingTitle === idea.title}
                isGeneratingSimilar={similarTitle === idea.title}
                onViewDetails={() => setDetailIdea(idea)}
                onSave={() => handleSaveIdea(idea)}
                onAnalyze={() => handleHandoff(idea, "idea-analyzer")}
                onBlueprint={() => handleHandoff(idea, "technical-blueprint")}
                onGenerateSimilar={() => {
                  setSimilarTitle(idea.title);
                  handleGenerate(1);
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Saved Ideas (displayed cleanly when the user has saved ideas) */}
      {savedIdeas.length > 0 && (
        <SavedIdeasList
          ideas={savedIdeas}
          deletingId={deletingId}
          onView={(idea) => setDetailIdea(idea)}
          onEdit={(idea) => setEditingIdea(idea)}
          onDelete={handleDeleteIdea}
          onAnalyze={(idea) => handleHandoff(idea, "idea-analyzer")}
          onBlueprint={(idea) => handleHandoff(idea, "technical-blueprint")}
        />
      )}

      <IdeaDetailModal
        idea={detailIdea}
        isOpen={Boolean(detailIdea)}
        onOpenChange={(open) => {
          if (!open) setDetailIdea(null);
        }}
        isSaved={detailIdea ? isIdeaSaved(detailIdea.title) : false}
        onSave={detailIdea ? () => handleSaveIdea(detailIdea) : undefined}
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
        isSaving={isUpdatingIdea}
        onOpenChange={(open) => {
          if (!open) setEditingIdea(null);
        }}
        onSubmit={handleUpdateIdea}
      />
    </div>
  );
}
