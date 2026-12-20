"use client";

import { AlertTriangle, BookmarkCheck, CheckCircle2, RefreshCw, Scale, Search } from "lucide-react";
import type { SavedDiscoveryIdeaRecord } from "@/lib/idea-discovery/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteIdeaDialog } from "./DeleteIdeaDialog";
import { IdeaCompareModal } from "./IdeaCompareModal";
import { IdeaDetailDrawer } from "./IdeaDetailDrawer";
import { SavedIdeaCard } from "./SavedIdeaCard";
import { type SavedMutationResult, useSavedDiscoveryIdeas } from "./useSavedDiscoveryIdeas";

interface SavedDiscoveryIdeasViewProps {
  records: SavedDiscoveryIdeaRecord[];
  isLoading?: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  onRename: (id: string, customTitle: string) => Promise<SavedMutationResult>;
  onDelete: (id: string) => Promise<SavedMutationResult>;
  onStartDiscovery: () => void;
}

export function SavedDiscoveryIdeasView({
  records, isLoading = false, loadError = null, onRetryLoad, onRename, onDelete, onStartDiscovery,
}: SavedDiscoveryIdeasViewProps) {
  const s = useSavedDiscoveryIdeas(records, onDelete);

  const handleRename = async (id: string, title: string): Promise<boolean> => {
    s.setActionError(null);
    s.setActionSuccess(null);
    const res = await onRename(id, title);
    if (!res.ok) {
      s.setActionError(res.error ?? "Unable to rename saved idea.");
      return false;
    }
    s.setActionSuccess(`Renamed idea to "${title}".`);
    return true;
  };

  if (isLoading && records.length === 0) {
    return (
      <div role="status" aria-live="polite" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl border border-border-main bg-bg-card p-6" />
        ))}
      </div>
    );
  }

  if (loadError && records.length === 0) {
    return (
      <div role="alert" className="mx-auto max-w-[700px] rounded-2xl border border-danger-border bg-danger-bg p-8 text-center">
        <AlertTriangle className="mx-auto mb-2.5 h-7 w-7 text-danger-text" aria-hidden="true" />
        <h2 className="text-base font-semibold text-text-main">Unable to load saved ideas</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-danger-text">{loadError}</p>
        {onRetryLoad && (
          <Button type="button" size="sm" className="mt-4" onClick={onRetryLoad}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
          </Button>
        )}
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="mx-auto max-w-[700px] rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
        <BookmarkCheck className="mx-auto mb-3 h-7 w-7 text-accent-primary" aria-hidden="true" />
        <h2 className="text-base font-semibold text-text-main">No saved ideas yet</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
          Generate ideas through the 3-step wizard and click Save to persist them in Supabase across refreshes and logins.
        </p>
        <Button type="button" size="sm" className="mt-4" onClick={onStartDiscovery}>
          Start Idea Discovery
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[1fr_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <Input value={s.searchQuery} onChange={(e) => s.setSearchQuery(e.target.value)} aria-label="Search saved ideas" placeholder="Search saved ideas by title, domain, or keyword..." className="pl-9" />
        </div>
        <select value={s.difficultyFilter} onChange={(e) => s.setDifficultyFilter(e.target.value)} aria-label="Filter saved ideas by difficulty" className="h-11 rounded-xl border border-border-main bg-input-bg px-3 text-sm text-text-main">
          <option value="All">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {s.actionError && <p role="alert" className="rounded-xl border border-danger-border bg-danger-bg px-4 py-2.5 text-xs text-danger-text">{s.actionError}</p>}
      {s.actionSuccess && (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-accent-primary/40 bg-accent-soft px-4 py-2.5 text-xs font-medium text-text-main">
          <CheckCircle2 className="h-4 w-4 text-accent-primary" aria-hidden="true" />
          {s.actionSuccess}
        </p>
      )}

      {s.comparedIdeas.length >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-primary/35 bg-accent-soft px-4 py-2.5 text-xs">
          <span className="font-medium text-text-main">{s.comparedIdeas.length} saved ideas selected for comparison</span>
          <Button type="button" size="sm" onClick={() => s.setIsCompareOpen(true)}>
            <Scale className="h-4 w-4" aria-hidden="true" /> Compare Now
          </Button>
        </div>
      )}

      {s.filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-8 text-center text-xs text-text-secondary">
          No saved ideas match your search or difficulty filter.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {s.filtered.map((rec) => (
            <SavedIdeaCard
              key={rec.id} record={rec} isCompared={s.comparedIds.includes(rec.id)}
              isBusyWorkspace={s.creatingWorkspaceId === rec.id} onRename={handleRename}
              onViewDetails={() => s.setDetailRecord(rec)} onToggleCompare={() => s.toggleCompare(rec.id)}
              onRequestDelete={() => s.setDeleteTarget(rec)} onCreateWorkspace={() => void s.createWorkspace(rec)}
            />
          ))}
        </div>
      )}

      <DeleteIdeaDialog
        ideaTitle={s.deleteTarget ? s.deleteTarget.customTitle || s.deleteTarget.idea.title : null}
        isDeleting={s.isDeleting} onCancel={() => s.setDeleteTarget(null)} onConfirm={() => void s.confirmDelete()}
      />
      <IdeaDetailDrawer
        idea={s.detailRecord?.idea ?? null} domainLabel={s.detailRecord?.domain} isSaved isSaving={false}
        onClose={() => s.setDetailRecord(null)} onSave={() => undefined}
        onEditRequirements={() => s.router.push("/project-builder/idea-generator")}
        onSendToValidator={() => s.detailRecord && s.router.push(`/project-builder/validator?ideaId=${encodeURIComponent(s.detailRecord.id)}`)}
        onCreateWorkspace={s.detailRecord ? () => void s.createWorkspace(s.detailRecord!) : undefined}
      />

      <IdeaCompareModal ideas={s.comparedIdeas} isOpen={s.isCompareOpen} onOpenChange={s.setIsCompareOpen} />
    </div>
  );
}
