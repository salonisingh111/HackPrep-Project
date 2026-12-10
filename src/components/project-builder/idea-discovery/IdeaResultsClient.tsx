"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { DiscoveryIdea, DiscoverySessionPayload, SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";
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

export function IdeaResultsClient({
  initialPayload,
  initialSavedRecords,
  shouldAutoGenerate,
}: IdeaResultsClientProps) {
  const router = useRouter();
  const state = useIdeaResults(initialPayload, initialSavedRecords, shouldAutoGenerate);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [difficultyFilter, setDifficultyFilter] = React.useState("All");
  const [sortBy, setSortBy] = React.useState("relevance");
  const [detailIdea, setDetailIdea] = React.useState<DiscoveryIdea | null>(null);
  const [comparedTitles, setComparedTitles] = React.useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = React.useState(false);

  const ideas = state.payload?.ideas ?? [];
  const filteredIdeas = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ideas.filter((idea) => {
      const diffOk = difficultyFilter === "All" || idea.difficulty === difficultyFilter;
      const qOk =
        !q || `${idea.title} ${idea.concept} ${idea.problem} ${idea.techStack.join(" ")}`.toLowerCase().includes(q);
      return diffOk && qOk;
    });
    return sortBy === "title" ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : list;
  }, [ideas, searchQuery, difficultyFilter, sortBy]);

  const isSavedTitle = (title: string) =>
    state.savedRecords.some((r) => r.idea.title.toLowerCase() === title.toLowerCase());
  const comparedIdeas = ideas.filter((i) => comparedTitles.includes(i.title));

  return (
    <div className="relative mx-auto max-w-[1320px] space-y-6">
      <DiscoveryPageBackdrop />
      <div className="relative z-10 space-y-6">
        <ResultsBriefBar
          brief={state.payload?.brief ?? null}
          isGenerating={state.isLoading}
          onEditRequirements={() => router.push("/project-builder/idea-generator")}
          onRegenerate={() => state.payload?.brief && void state.runGenerate(state.payload.brief)}
        />

        {state.isLoading ? (
          <ResultsLoadingState />
        ) : state.errorMsg ? (
          <ResultsErrorState
            error={state.errorMsg}
            onRetry={() => state.payload?.brief && void state.runGenerate(state.payload.brief)}
            onEdit={() => router.push("/project-builder/idea-generator")}
          />
        ) : ideas.length === 0 ? (
          <ResultsEmptyState />
        ) : (
          <>
            <ResultsFilterBar
              searchQuery={searchQuery}
              difficultyFilter={difficultyFilter}
              sortBy={sortBy}
              compareCount={comparedIdeas.length}
              toastUndo={state.toastUndo}
              onSearchChange={setSearchQuery}
              onDifficultyChange={setDifficultyFilter}
              onSortChange={setSortBy}
              onOpenCompare={() => setIsCompareOpen(true)}
              onUndoSave={() => void state.handleUndoSave()}
              onDismissToast={state.dismissToast}
            />

            {filteredIdeas.length === 0 ? (
              <ResultsNoMatchState onClearFilters={() => { setSearchQuery(""); setDifficultyFilter("All"); }} />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredIdeas.map((idea, idx) => (
                  <DiscoveryIdeaCard
                    key={idea.title}
                    idea={idea}
                    index={idx}
                    isSaved={isSavedTitle(idea.title)}
                    isSaving={state.savingTitle === idea.title}
                    isCompared={comparedTitles.includes(idea.title)}
                    onViewDetails={() => setDetailIdea(idea)}
                    onSave={() => void state.handleSave(idea)}
                    onToggleCompare={() =>
                      setComparedTitles((cur) =>
                        cur.includes(idea.title) ? cur.filter((t) => t !== idea.title) : [...cur.slice(-2), idea.title]
                      )
                    }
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
        isSaved={detailIdea ? isSavedTitle(detailIdea.title) : false}
        isSaving={detailIdea ? state.savingTitle === detailIdea.title : false}
        onClose={() => setDetailIdea(null)}
        onSave={() => detailIdea && void state.handleSave(detailIdea)}
        onEditRequirements={() => router.push("/project-builder/idea-generator")}
        onSendToValidator={() => detailIdea && state.sendToValidator(detailIdea)}
      />

      <IdeaCompareModal ideas={comparedIdeas} isOpen={isCompareOpen} onOpenChange={setIsCompareOpen} />
    </div>
  );
}
