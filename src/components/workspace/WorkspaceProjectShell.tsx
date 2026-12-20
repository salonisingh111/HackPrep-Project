"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import type { WorkspaceProjectFullData, WorkspaceTab } from "@/lib/workspace/types";
import { ValidatorToast } from "@/components/project-validator/ValidatorToast";
import { BlueprintSyncModal } from "./BlueprintSyncModal";
import { HackathonSettingsDrawer } from "./HackathonSettingsDrawer";
import { useWorkspaceProjectState } from "./useWorkspaceProjectState";
import { WorkspaceActivityTab } from "./WorkspaceActivityTab";
import { WorkspaceBoardTab } from "./WorkspaceBoardTab";
import { WorkspaceDocsTab } from "./WorkspaceDocsTab";
import { WorkspaceOverviewTab } from "./WorkspaceOverviewTab";
import { WorkspaceProjectHeader } from "./WorkspaceProjectHeader";
import { WorkspaceSubmissionTab } from "./WorkspaceSubmissionTab";
import { WorkspaceTabBar } from "./WorkspaceTabBar";
import { WorkspaceTimelineTab } from "./WorkspaceTimelineTab";

interface WorkspaceProjectShellProps {
  initialData: WorkspaceProjectFullData;
  activeTab: WorkspaceTab;
  currentUserId: string;
}

export function WorkspaceProjectShell({
  initialData,
  activeTab,
  currentUserId,
}: WorkspaceProjectShellProps) {
  const router = useRouter();
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [isSyncOpen, setIsSyncOpen] = React.useState(false);

  const state = useWorkspaceProjectState(initialData, currentUserId, () => router.refresh());
  const isOwner = initialData.project.ownerId === currentUserId;

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 pb-12">
      <div className="flex items-center justify-between gap-2 text-xs">
        <Link href="/project-workspace" className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-text-secondary hover:text-text-main">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> My projects
        </Link>
      </div>

      <WorkspaceProjectHeader
        project={initialData.project}
        projects={initialData.projects}
        members={initialData.members}
        activeTab={activeTab}
        isOwner={isOwner}
        blueprintDiff={initialData.blueprintDiff}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenSync={() => setIsSyncOpen(true)}
      />

      <WorkspaceTabBar projectId={initialData.project.id} activeTab={activeTab} />

      <div aria-live="polite">
        {state.errorMsg && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-xs text-danger-text">
            <span>{state.errorMsg}</span>
            <button type="button" onClick={() => { state.clearError(); router.refresh(); }} className="inline-flex items-center gap-1 font-semibold underline">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
            </button>
          </div>
        )}
      </div>

      {activeTab === "overview" && (
        <WorkspaceOverviewTab
          project={initialData.project} currentUserId={currentUserId} isOwner={isOwner} members={initialData.members}
          tasks={state.tasks} milestones={state.milestones} checkins={state.checkins} activities={state.activities}
          submissionItems={state.submissionItems} memberAvailability={state.memberAvailability} blueprintStack={initialData.blueprintStack}
          blueprintDiff={initialData.blueprintDiff} judgingCriteria={state.judgingCriteria} validatorRisks={initialData.validatorRisks}
          onSetAvailability={state.setMyAvailability} onOpenSettings={() => setIsSettingsOpen(true)} onOpenSync={() => setIsSyncOpen(true)}
        />
      )}
      {activeTab === "board" && (
        <WorkspaceBoardTab
          tasks={state.tasks} subtasks={state.subtasks} comments={state.comments} activities={state.activities}
          members={initialData.members} blueprintId={initialData.project.blueprintId} canEdit={initialData.canEdit} isOffline={state.isOffline}
          onCreateTask={state.createTask} onUpdateTask={state.updateTask} onDeleteTask={state.deleteTask}
          onAddSubtask={state.addSubtask} onToggleSubtask={state.toggleSubtask} onReorderSubtask={state.reorderSubtask}
          onDeleteSubtask={state.deleteSubtask} onAddComment={state.addComment}
        />
      )}
      {activeTab === "timeline" && (
        <WorkspaceTimelineTab
          project={initialData.project} milestones={state.milestones} tasks={state.tasks} memberAvailability={state.memberAvailability}
          canEdit={initialData.canEdit} onToggleMilestone={state.toggleMilestone} onCreateMilestone={state.createMilestone}
          onUpdateMilestone={state.updateMilestone} onDeleteMilestone={state.deleteMilestone}
          onSetTaskDueDate={(taskId, dueDate) => state.updateTask(taskId, { dueDate })}
        />
      )}
      {activeTab === "docs" && (
        <WorkspaceDocsTab
          projectId={initialData.project.id} blueprintRevision={initialData.project.blueprintRevision} currentUserId={currentUserId}
          members={initialData.members} canEdit={initialData.canEdit} documents={state.documents} documentVersions={state.documentVersions}
          tasks={state.tasks} submissionItems={state.submissionItems} blueprintDocsBySection={initialData.blueprintDocsBySection}
          lastRemoteUpdate={state.lastRemoteDocUpdate} onClearRemoteUpdate={state.clearRemoteDocUpdate}
          onCreateDocument={state.createDocument} onSaveDocument={state.saveDocument}
          onLinkTasks={state.linkDocumentTasks} onAddToSubmission={state.addDocToSubmission}
        />
      )}
      {activeTab === "activity" && (
        <WorkspaceActivityTab
          projectId={initialData.project.id} projectCreatedAt={initialData.project.createdAt} timezone={initialData.project.timezone}
          currentUserId={currentUserId} isOwner={isOwner} canEdit={initialData.canEdit}
          members={initialData.members} formerMembers={initialData.formerMembers} tasks={state.tasks}
          documents={state.documents} comments={state.comments} availability={state.memberAvailability}
          checkins={state.checkins} activities={state.activities} onUpsertCheckin={state.upsertCheckin}
          onSaveFocus={state.updateProjectFocus} onMarkTaskBlocked={(taskId, blockedReason) => state.updateTask(taskId, { isBlocked: true, blockedReason })}
        />
      )}
      {activeTab === "submission" && (
        <WorkspaceSubmissionTab
          project={initialData.project} projectStatus={state.projectStatus} submittedAt={state.submittedAt}
          items={state.submissionItems} judgingCriteria={state.judgingCriteria} members={initialData.members}
          documents={state.documents} isOwner={isOwner} canEdit={initialData.canEdit}
          onUpdateItem={state.updateSubmissionItemV2} onCreateItem={state.createSubmissionItem}
          onDeleteItem={state.deleteSubmissionItem} onReorderItems={state.reorderSubmissionItems}
          onMapCriterion={state.mapJudgingCriterion} onMarkSubmitted={state.markProjectSubmitted} onReopen={state.reopenProjectSubmission}
        />
      )}

      <HackathonSettingsDrawer isOpen={isSettingsOpen} project={initialData.project} teams={initialData.teams} onClose={() => setIsSettingsOpen(false)} onSaved={() => router.refresh()} />
      <BlueprintSyncModal isOpen={isSyncOpen} projectId={initialData.project.id} diff={initialData.blueprintDiff} onClose={() => setIsSyncOpen(false)} onSynced={() => router.refresh()} />
      <ValidatorToast message={state.toastMsg} />
    </div>
  );
}
