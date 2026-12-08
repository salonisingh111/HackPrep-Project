"use client";

import * as React from "react";
import { CheckSquare, Flag, Info, Trash2, Trophy, UserPlus, Users } from "lucide-react";
import type { AppNotification } from "@/lib/notifications/server";
import { cn } from "@/lib/utils";

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function getTypeIcon(type: string) {
  if (type === "team_invite" || type === "team_join_request" || type === "team_join_result") return UserPlus;
  if (type.startsWith("team")) return Users;
  if (type.startsWith("task")) return CheckSquare;
  if (type === "milestone" || type === "project_update") return Flag;
  if (type.startsWith("hackathon")) return Trophy;
  return Info;
}

interface NotificationItemRowProps {
  item: AppNotification;
  onOpen: (item: AppNotification) => void;
  onDelete: (item: AppNotification) => void;
}

export function NotificationItemRow({ item, onOpen, onDelete }: NotificationItemRowProps) {
  const Icon = getTypeIcon(item.type);

  return (
    <li
      className={cn(
        "group flex items-start gap-2 px-3 py-2.5 transition-colors duration-150",
        item.isRead ? "bg-bg-card hover:bg-bg-elevated/60" : "bg-accent-soft/45 hover:bg-accent-soft/70"
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="flex min-w-0 flex-1 items-start gap-2.5 rounded-lg p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <span className="relative mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-main bg-bg-secondary text-accent-primary">
          <Icon className="h-4 w-4" aria-hidden="true" />
          {!item.isRead && (
            <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent-primary" />
          )}
        </span>

        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className={cn("truncate text-xs font-semibold", item.isRead ? "text-text-secondary" : "text-text-main")}>
              {item.title}
            </span>
            <span className="shrink-0 text-[11px] text-text-muted">
              {formatRelativeTime(item.createdAt)}
            </span>
          </span>
          {item.message && (
            <span className="line-clamp-2 block text-xs leading-relaxed text-text-secondary">
              {item.message}
            </span>
          )}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label={`Delete notification: ${item.title}`}
        title="Delete notification"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors duration-150 hover:bg-danger-bg hover:text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </li>
  );
}
