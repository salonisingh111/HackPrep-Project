"use client";

import * as React from "react";
import { Activity, ArrowUp, ChevronDown } from "lucide-react";
import type { WorkspaceActivityEvent, WorkspaceCheckin, WorkspaceMember } from "@/lib/workspace/types";
import { Button } from "@/components/ui/button";
import { buildFeedItems, resolveActorDisplay, type ActivityFeedFilter, type CombinedFeedItem } from "./activity-utils";
import { ActivityFeedItem } from "./ActivityFeedItem";

interface ActivityFeedListProps {
  projectId: string;
  checkins: WorkspaceCheckin[];
  activities: WorkspaceActivityEvent[];
  members: WorkspaceMember[];
  formerMembers: WorkspaceMember[];
  highlightedCheckinId: string | null;
}

const FILTERS: { id: ActivityFeedFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "checkins", label: "Check-ins" },
  { id: "tasks", label: "Tasks" },
  { id: "docs", label: "Docs" },
];

export function ActivityFeedList(props: ActivityFeedListProps) {
  const [filter, setFilter] = React.useState<ActivityFeedFilter>("all");
  const [extraCheckins, setExtraCheckins] = React.useState<WorkspaceCheckin[]>([]);
  const [extraActivities, setExtraActivities] = React.useState<WorkspaceActivityEvent[]>([]);
  const [extraProfiles, setExtraProfiles] = React.useState<WorkspaceMember[]>([]);
  const [hasMore, setHasMore] = React.useState(props.checkins.length + props.activities.length >= 20);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [liveFlashIds, setLiveFlashIds] = React.useState<Set<string>>(() => new Set());
  const [pendingCount, setPendingCount] = React.useState(0);
  const [visibleSnapshot, setVisibleSnapshot] = React.useState<CombinedFeedItem[] | null>(null);
  const feedTopRef = React.useRef<HTMLDivElement | null>(null);
  const prevTopIdsRef = React.useRef<Set<string>>(new Set());

  const mergedCheckins = React.useMemo(() => {
    const map = new Map<string, WorkspaceCheckin>();
    for (const c of [...props.checkins, ...extraCheckins]) if (!map.has(c.id)) map.set(c.id, c);
    return Array.from(map.values());
  }, [props.checkins, extraCheckins]);

  const mergedActivities = React.useMemo(() => {
    const map = new Map<string, WorkspaceActivityEvent>();
    for (const a of [...props.activities, ...extraActivities]) if (!map.has(a.id)) map.set(a.id, a);
    return Array.from(map.values());
  }, [props.activities, extraActivities]);

  const allItems = React.useMemo(() => buildFeedItems(mergedCheckins, mergedActivities, filter), [mergedCheckins, mergedActivities, filter]);

  React.useEffect(() => {
    const topIds = new Set(allItems.map((i) => i.id));
    if (prevTopIdsRef.current.size === 0) { prevTopIdsRef.current = topIds; return; }
    const added = allItems.filter((i) => !prevTopIdsRef.current.has(i.id));
    prevTopIdsRef.current = topIds;
    if (added.length === 0) return;

    const topY = feedTopRef.current?.getBoundingClientRect().top ?? 0;
    if (topY < -40) {
      setVisibleSnapshot((cur) => cur ?? allItems.filter((i) => !added.some((a) => a.id === i.id)));
      setPendingCount((c) => c + added.length);
    } else {
      setVisibleSnapshot(null);
      setLiveFlashIds(new Set(added.map((a) => a.id)));
      setTimeout(() => setLiveFlashIds(new Set()), 1250);
    }
  }, [allItems]);

  React.useEffect(() => {
    if (!props.highlightedCheckinId) return;
    setLiveFlashIds(new Set([`chk-${props.highlightedCheckinId}`]));
    const t = setTimeout(() => setLiveFlashIds(new Set()), 1250);
    return () => clearTimeout(t);
  }, [props.highlightedCheckinId]);

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    try {
      const res = await fetch(`/api/workspace/v2/activity?projectId=${encodeURIComponent(props.projectId)}&offset=${allItems.length}&limit=20&filter=${filter}`);
      const json = (await res.json()) as {
        data?: {
          items?: ({ kind: "checkin"; checkin: WorkspaceCheckin } | { kind: "event"; activity: WorkspaceActivityEvent })[];
          hasMore?: boolean;
          profiles?: { userId: string; fullName: string; username: string; avatarUrl: string }[];
        };
      };
      const items = json.data?.items ?? [];
      setExtraCheckins((cur) => [...cur, ...items.filter((i): i is { kind: "checkin"; checkin: WorkspaceCheckin } => i.kind === "checkin").map((i) => i.checkin)]);
      setExtraActivities((cur) => [...cur, ...items.filter((i): i is { kind: "event"; activity: WorkspaceActivityEvent } => i.kind === "event").map((i) => i.activity)]);
      if (json.data?.profiles) setExtraProfiles((cur) => [...cur, ...json.data!.profiles!.map((p) => ({ ...p, role: "former" }))]);
      setHasMore(Boolean(json.data?.hasMore));
    } finally { setIsLoadingMore(false); }
  };

  const displayItems = visibleSnapshot ?? allItems;
  const allFormer = React.useMemo(() => [...props.formerMembers, ...extraProfiles], [props.formerMembers, extraProfiles]);

  return (
    <section ref={feedTopRef} className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-text-main"><Activity className="h-4 w-4 text-accent-primary" aria-hidden="true" /> Team Feed ({allItems.length})</h2>
        <div role="tablist" aria-label="Filter team feed" className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} onClick={() => { prevTopIdsRef.current = new Set(); setFilter(f.id); setVisibleSnapshot(null); setPendingCount(0); }} className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors ${filter === f.id ? "border-accent-primary bg-accent-soft text-accent-primary" : "border-border-main bg-bg-secondary text-text-secondary hover:text-text-main"}`}>{f.label}</button>
          ))}
        </div>
      </div>

      {pendingCount > 0 && (
        <div className="sticky top-2 z-10 flex justify-center">
          <Button type="button" size="sm" onClick={() => { setVisibleSnapshot(null); setPendingCount(0); feedTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" /> {pendingCount} new update{pendingCount === 1 ? "" : "s"}
          </Button>
        </div>
      )}

      {displayItems.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-main p-6 text-center text-xs text-text-secondary">No activity recorded for this filter yet.</p>
      ) : (
        <ul className="space-y-2.5 text-xs">
          {displayItems.map((item, idx) => {
            const actor = resolveActorDisplay(item.actorId, props.members, allFormer);
            return (
              <ActivityFeedItem key={item.id} projectId={props.projectId} item={item} actorName={actor.name} isFormer={actor.isFormer} isFlashing={liveFlashIds.has(item.id)} animationDelayMs={idx < 10 ? idx * 30 : undefined} />
            );
          })}
        </ul>
      )}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button type="button" size="sm" variant="secondary" disabled={isLoadingMore} onClick={() => void handleLoadMore()}>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> {isLoadingMore ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}
    </section>
  );
}
