"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getFeedEventHref, type CombinedFeedItem } from "./activity-utils";

interface ActivityFeedItemProps {
  projectId: string;
  item: CombinedFeedItem;
  actorName: string;
  isFormer: boolean;
  isFlashing: boolean;
  animationDelayMs?: number;
}

export function ActivityFeedItem({
  projectId, item, actorName, isFormer, isFlashing, animationDelayMs,
}: ActivityFeedItemProps) {
  const href = item.kind === "event" ? getFeedEventHref(projectId, item.entityType, item.entityId) : null;

  return (
    <li
      style={animationDelayMs !== undefined ? { animationDelay: `${animationDelayMs}ms` } : undefined}
      className={`hp-fade-up rounded-xl border border-border-main bg-bg-secondary/55 p-3.5 ${isFlashing ? "hp-feed-slide hp-live-flash" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
        <div className="flex items-center gap-2">
          <strong className="text-text-main">{actorName}</strong>
          {isFormer && (
            <span className="rounded-full border border-border-main bg-bg-card px-2 py-0.5 text-[10px] font-medium text-text-secondary">
              Former member
            </span>
          )}
          {item.kind === "checkin" && item.updatedAt > item.createdAt && (
            <span className="text-[10px] text-text-muted">(Edited)</span>
          )}
        </div>
        <span>
          {new Date(item.createdAt).toLocaleString([], {
            month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
          })}
        </span>
      </div>

      {item.kind === "checkin" ? (
        <div className="mt-1.5 space-y-1">
          <p><span className="font-semibold text-accent-primary">Did:</span> {item.did}</p>
          <p><span className="font-semibold text-text-main">Next:</span> {item.next}</p>
          {item.blockers && <p className="text-warning-text"><strong>Blocker:</strong> {item.blockers}</p>}
        </div>
      ) : (
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-text-main">{item.summary}</p>
          {href && (
            <Link href={href} className="inline-flex shrink-0 items-center gap-1 font-semibold text-accent-primary hover:underline">
              Open <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </li>
  );
}
