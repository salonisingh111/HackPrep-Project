"use client";

import * as React from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  WorkspaceActivityEvent, WorkspaceCheckin, WorkspaceDocument,
  WorkspaceMember, WorkspaceMemberAvailability, WorkspaceTask, WorkspaceTaskComment,
} from "@/lib/workspace/types";
import { getProjectTodayDate } from "./activity/activity-utils";
import { ActivityMemberCards } from "./activity/ActivityMemberCards";
import { ActivityCheckinComposer } from "./activity/ActivityCheckinComposer";
import { ActivityFeedList } from "./activity/ActivityFeedList";

interface WorkspaceActivityTabProps {
  projectId: string;
  projectCreatedAt: string;
  timezone: string;
  currentUserId: string;
  isOwner: boolean;
  canEdit: boolean;
  members: WorkspaceMember[];
  formerMembers: WorkspaceMember[];
  tasks: WorkspaceTask[];
  documents: WorkspaceDocument[];
  comments: WorkspaceTaskComment[];
  availability: WorkspaceMemberAvailability[];
  checkins: WorkspaceCheckin[];
  activities: WorkspaceActivityEvent[];
  onUpsertCheckin: (did: string, next: string, blockers: string | null) => Promise<WorkspaceCheckin | null>;
  onSaveFocus: (targetUserId: string, projectFocus: string) => Promise<boolean>;
  onMarkTaskBlocked: (taskId: string, blockedReason: string) => Promise<boolean>;
}

export function WorkspaceActivityTab(props: WorkspaceActivityTabProps) {
  const [onlineUserIds, setOnlineUserIds] = React.useState<Set<string>>(() => new Set([props.currentUserId]));
  const [isTabHidden, setIsTabHidden] = React.useState(false);
  const [highlightedCheckinId, setHighlightedCheckinId] = React.useState<string | null>(null);

  const todayDate = React.useMemo(() => getProjectTodayDate(props.timezone), [props.timezone]);
  const myTodayCheckin = React.useMemo(
    () => props.checkins.find((c) => c.userId === props.currentUserId && c.checkinDate === todayDate) ?? null,
    [props.checkins, props.currentUserId, todayDate]
  );

  React.useEffect(() => {
    const onVis = () => setIsTabHidden(document.hidden);
    setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  React.useEffect(() => {
    const sb = createSupabaseBrowserClient();
    if (!sb) return;
    const ch = sb.channel(`workspace-presence-${props.projectId}`, {
      config: { presence: { key: props.currentUserId } },
    });

    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState<{ userId?: string }>();
      setOnlineUserIds(new Set(Object.keys(state).concat(props.currentUserId)));
    }).subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ userId: props.currentUserId, activeAt: new Date().toISOString() });
      }
    });

    return () => { void sb.removeChannel(ch); };
  }, [props.projectId, props.currentUserId]);

  return (
    <div className={`space-y-6 ${isTabHidden ? "hp-tab-hidden" : ""}`}>
      <ActivityMemberCards
        projectId={props.projectId}
        projectCreatedAt={props.projectCreatedAt}
        todayDate={todayDate}
        currentUserId={props.currentUserId}
        isOwner={props.isOwner}
        canEdit={props.canEdit}
        members={props.members}
        tasks={props.tasks}
        availability={props.availability}
        checkins={props.checkins}
        activities={props.activities}
        documents={props.documents}
        comments={props.comments}
        onlineUserIds={onlineUserIds}
        onSaveFocus={props.onSaveFocus}
      />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr] lg:items-start">
        <ActivityCheckinComposer
          todayCheckin={myTodayCheckin}
          tasks={props.tasks}
          canEdit={props.canEdit}
          onSubmitCheckin={props.onUpsertCheckin}
          onMarkTaskBlocked={props.onMarkTaskBlocked}
          onHighlightCheckin={(id) => {
            setHighlightedCheckinId(id);
            setTimeout(() => setHighlightedCheckinId((cur) => (cur === id ? null : cur)), 1300);
          }}
        />
        <ActivityFeedList
          projectId={props.projectId}
          checkins={props.checkins}
          activities={props.activities}
          members={props.members}
          formerMembers={props.formerMembers}
          highlightedCheckinId={highlightedCheckinId}
        />
      </div>
    </div>
  );
}
