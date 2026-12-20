"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { type DiscoveryIdea, type DiscoverySessionPayload, resolveEffectiveDomain, type SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";
import { DiscoveryIdeaCard } from "./DiscoveryIdeaCard";
import { DiscoveryPageBackdrop } from "./DiscoveryPageBackdrop";
import { IdeaCompareModal } from "./IdeaCompareModal";
import { IdeaDetailDrawer } from "./IdeaDetailDrawer";
import { ResultsBriefBar } from "./ResultsBriefBar";
import { ResultsFilterBar } from "./ResultsFilterBar";
import { ResultsEmptyState, ResultsErrorState, ResultsLoadingState, ResultsNoMatchState } from "./ResultsStates";
import { useIdeaResults } from "./useIdeaResults";

interface IdeaResultsClientProps {
  initialPayload: DiscoverySessionPayload | null;
  initialSavedRecords: SavedDiscoveryIdeaRecord[];
  shouldAutoGenerate: boolean;
}

export function IdeaResultsClient({ initialPayload, initialSavedRecords, shouldAutoGenerate }: IdeaResultsClientProps) {
  const router = useRouter();
  const state = useIdeaResults(initialPayload, initialSavedRecords, shouldAutoGenerate);
  const [filters, setFilters] = React.useState({ search: "", difficulty: "All", tech: "All", saved: "all", sort: "relevance" });
  const [detailIdea, setDetailIdea] = React.useState<DiscoveryIdea | null>(null);
  const [isCompareOpen, setIsCompareOpen] = React.useState(false);

  const ideas = state.payload?.ideas ?? [];
  const domainLabel = state.payload?.brief ? resolveEffectiveDomain(state.payload.brief) : undefined;
  const availableTechs = React.useMemo(() => Array.from(new Set(ideas.flatMap((i) => i.techStack))).sort(), [ideas]);
  const isSavedTitle = React.useCallback(
    (title: string) => state.savedRecords.some((r) => r.idea.title.toLowerCase() === title.toLowerCase()),
    [state.savedRecords]
  );

  const filteredIdeas = React.useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = ideas.filter((idea) => {
      const saved = isSavedTitle(idea.title);
      const qOk = !q || `${idea.title} ${idea.concept} ${idea.problem} ${idea.techStack.join(" ")}`.toLowerCase().includes(q);
      return (filters.difficulty === "All" || idea.difficulty === filters.difficulty) &&
        (filters.tech === "All" || idea.techStack.includes(filters.tech)) &&
        (filters.saved === "all" || (filters.saved === "saved" ? saved : !saved)) && qOk;
    });
    return filters.sort === "title" ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : list;
  }, [ideas, filters, isSavedTitle]);

  const comparedIdeas = ideas.filter((i) => state.comparedTitles.includes(i.title));
  const getValidatorId = (title: string) => {
    const lower = title.toLowerCase();
    return state.payload?.validatorLinks?.[lower] ?? state.savedRecords.find((r) => r.idea.title.toLowerCase() === lower)?.validatorId ?? null;
  };

  return (
    <div className="relative mx-auto max-w-[1320px] space-y-6">
      <DiscoveryPageBackdrop />
      <div className="relative z-10 space-y-6">
        <ResultsBriefBar
          brief={state.payload?.brief ?? null}
          rateLimit={state.rateLimit}
          savedCount={state.savedRecords.length}
          isGenerating={state.isLoading}
          onEditRequirements={() => router.push("/project-builder/idea-generator")}
          onRegenerate={() => state.payload?.brief && void state.runGenerate(state.payload.brief)}
        />

        {state.inlineNotice && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">
            <span>{state.inlineNotice}</span>
            <div className="flex items-center gap-3">
              {state.failedSaveIdea && (
                <button type="button" onClick={() => state.failedSaveIdea && void state.handleSave(state.failedSaveIdea)} className="font-semibold underline">
                  Retry save
                </button>
              )}
              <button type="button" onClick={state.dismissNotice} className="font-semibold underline">Dismiss</button>
            </div>
          </div>
        )}

        {state.isLoading ? <ResultsLoadingState /> : state.errorMsg ? (
          <ResultsErrorState
            error={state.errorMsg}
            onRetry={() => state.payload?.brief && void state.runGenerate(state.payload.brief)}
            onEdit={() => router.push("/project-builder/idea-generator")}
          />
        ) : ideas.length === 0 ? <ResultsEmptyState /> : (
          <>
            <ResultsFilterBar
              searchQuery={filters.search}
              difficultyFilter={filters.difficulty}
              techFilter={filters.tech}
              savedFilter={filters.saved}
              sortBy={filters.sort}
              availableTechs={availableTechs}
              compareCount={comparedIdeas.length}
              toastUndo={state.toastUndo}
              onSearchChange={(search) => setFilters((f) => ({ ...f, search }))}
              onDifficultyChange={(difficulty) => setFilters((f) => ({ ...f, difficulty }))}
              onTechChange={(tech) => setFilters((f) => ({ ...f, tech }))}
              onSavedFilterChange={(saved) => setFilters((f) => ({ ...f, saved }))}
              onSortChange={(sort) => setFilters((f) => ({ ...f, sort }))}
              onOpenCompare={() => setIsCompareOpen(true)}
              onClearCompare={state.clearCompare}
              onUndoSave={() => void state.handleUndoSave()}
              onDismissToast={state.dismissToast}
            />

            {filteredIdeas.length === 0 ? (
              <ResultsNoMatchState onClearFilters={() => setFilters({ search: "", difficulty: "All", tech: "All", saved: "all", sort: filters.sort })} />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredIdeas.map((idea, idx) => (
                  <DiscoveryIdeaCard
                    key={`${idea.generatedIdeaId ?? idea.title}-${idx}`} idea={idea} domainLabel={domainLabel} index={idx}
                    isSaved={isSavedTitle(idea.title)} isSaving={state.savingTitle === idea.title}
                    isCompared={state.comparedTitles.includes(idea.title)} isBusyAction={state.busyCardTitle === idea.title}
                    validatorId={getValidatorId(idea.title)} onViewDetails={() => setDetailIdea(idea)}
                    onSave={() => void state.handleToggleSave(idea)} onToggleCompare={() => state.toggleCompare(idea.title)}
                    onMoreLikeThis={() => void state.handleSingleIdeaAction("more_like_this", idea)}
                    onReplace={() => void state.handleSingleIdeaAction("replace", idea)}
                    onSendToValidator={() => state.sendToValidator(idea)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <IdeaDetailDrawer
        idea={detailIdea}
        domainLabel={domainLabel}
        isSaved={detailIdea ? isSavedTitle(detailIdea.title) : false}
        isSaving={detailIdea ? state.savingTitle === detailIdea.title : false}
        onClose={() => setDetailIdea(null)}
        onSave={() => detailIdea && void state.handleToggleSave(detailIdea)}
        onEditRequirements={() => router.push("/project-builder/idea-generator")}
        onSendToValidator={() => detailIdea && state.sendToValidator(detailIdea)}
        onCreateWorkspace={detailIdea ? () => void state.createWorkspace(detailIdea) : undefined}
      />

      <IdeaCompareModal ideas={comparedIdeas} isOpen={isCompareOpen} onOpenChange={setIsCompareOpen} />
    </div>
  );
}
