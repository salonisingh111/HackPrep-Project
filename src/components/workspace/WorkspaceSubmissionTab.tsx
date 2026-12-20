"use client";

import * as React from "react";
import type {
  WorkspaceDocument, WorkspaceJudgingCriterion, WorkspaceMember,
  WorkspaceProjectStatus, WorkspaceProjectSummary, WorkspaceSubmissionItem,
} from "@/lib/workspace/types";
import { normalizeSubmissionGroup, SUBMISSION_GROUPS, type SubmissionGroup } from "./submission/submission-utils";
import { SubmissionReadinessHeader } from "./submission/SubmissionReadinessHeader";
import { SubmissionAddItemForm } from "./submission/SubmissionAddItemForm";
import { SubmissionItemRow } from "./submission/SubmissionItemRow";
import { SubmissionJudgingCard } from "./submission/SubmissionJudgingCard";
import { SubmissionReviewModal } from "./submission/SubmissionReviewModal";

interface WorkspaceSubmissionTabProps {
  project: WorkspaceProjectSummary;
  projectStatus: WorkspaceProjectStatus;
  submittedAt: string | null;
  items: WorkspaceSubmissionItem[];
  judgingCriteria: WorkspaceJudgingCriterion[];
  members: WorkspaceMember[];
  documents: WorkspaceDocument[];
  isOwner: boolean;
  canEdit: boolean;
  onUpdateItem: (id: string, p: { status?: "open" | "ready"; link?: string | null; note?: string; ownerId?: string | null; required?: boolean; linkedDocId?: string | null }) => Promise<boolean>;
  onCreateItem: (input: { groupName: SubmissionGroup; title: string; required: boolean; requiresLink: boolean }) => Promise<boolean>;
  onDeleteItem: (id: string) => Promise<void>;
  onReorderItems: (orderedIds: string[]) => Promise<void>;
  onMapCriterion: (id: string, submissionItemId: string | null, linkedDocId: string | null) => Promise<void>;
  onMarkSubmitted: () => Promise<boolean>;
  onReopen: () => Promise<boolean>;
}

export function WorkspaceSubmissionTab(props: WorkspaceSubmissionTabProps) {
  const [isSubmissionMode, setIsSubmissionMode] = React.useState(false);
  const [isReviewOpen, setIsReviewOpen] = React.useState(false);
  const isLocked = props.projectStatus === "submitted";

  const sortedItems = React.useMemo(
    () => [...props.items].sort((a, b) => (a.required !== b.required ? (a.required ? -1 : 1) : a.sort - b.sort)),
    [props.items]
  );

  const visibleItems = React.useMemo(
    () => (isSubmissionMode ? sortedItems.filter((i) => i.required && i.status !== "ready") : sortedItems),
    [sortedItems, isSubmissionMode]
  );

  const moveItem = (itemId: string, dir: -1 | 1) => {
    const idx = sortedItems.findIndex((i) => i.id === itemId);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sortedItems.length) return;
    const next = [...sortedItems];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    void props.onReorderItems(next.map((i) => i.id));
  };

  return (
    <div className="space-y-6">
      <SubmissionReadinessHeader
        items={props.items}
        deadlineIso={props.project.submissionDeadline}
        projectStatus={props.projectStatus}
        submittedAt={props.submittedAt}
        isOwner={props.isOwner}
        isSubmissionMode={isSubmissionMode}
        onToggleSubmissionMode={() => setIsSubmissionMode((v) => !v)}
        onOpenFinalReview={() => setIsReviewOpen(true)}
        onReopen={props.onReopen}
      />

      <SubmissionAddItemForm isOwner={props.isOwner} isLocked={isLocked} onAddItem={props.onCreateItem} />

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-8 text-center text-xs text-text-secondary">
          {isSubmissionMode ? "All required items are Ready! Turn off Submission mode or open Final review." : "No checklist items yet."}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {SUBMISSION_GROUPS.map((group, gIdx) => {
            const groupItems = visibleItems.filter((i) => normalizeSubmissionGroup(i.groupName) === group);
            if (groupItems.length === 0) return null;
            return (
              <section key={group} style={{ animationDelay: `${gIdx * 60}ms` }} className="hp-fade-up space-y-3 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-text-main">{group}</h3>
                  <span className="text-[11px] font-medium text-text-muted">{groupItems.filter((i) => i.status === "ready").length}/{groupItems.length} ready</span>
                </div>
                <div className="space-y-2.5">
                  {groupItems.map((item) => {
                    const globalIdx = sortedItems.findIndex((s) => s.id === item.id);
                    return (
                      <SubmissionItemRow
                        key={item.id}
                        projectId={props.project.id}
                        item={item}
                        members={props.members}
                        documents={props.documents}
                        isOwner={props.isOwner}
                        canEdit={props.canEdit}
                        isLocked={isLocked}
                        canMoveUp={globalIdx > 0}
                        canMoveDown={globalIdx >= 0 && globalIdx < sortedItems.length - 1}
                        onUpdate={props.onUpdateItem}
                        onMove={moveItem}
                        onDelete={(id) => void props.onDeleteItem(id)}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <SubmissionJudgingCard
        criteria={props.judgingCriteria}
        items={props.items}
        documents={props.documents}
        isOwner={props.isOwner}
        isLocked={isLocked}
        onMapCriterion={props.onMapCriterion}
      />

      <SubmissionReviewModal
        isOpen={isReviewOpen}
        project={props.project}
        items={props.items}
        members={props.members}
        documents={props.documents}
        criteria={props.judgingCriteria}
        canEdit={props.canEdit}
        isSubmitted={isLocked}
        onMarkSubmitted={props.onMarkSubmitted}
        onClose={() => setIsReviewOpen(false)}
      />
    </div>
  );
}
