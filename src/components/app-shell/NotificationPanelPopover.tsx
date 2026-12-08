"use client";

import * as React from "react";
import { Bell, CheckCheck, RefreshCw, Trash2 } from "lucide-react";
import type { AppNotification } from "@/lib/notifications/server";
import { NotificationItemRow } from "./NotificationItemRow";

interface NotificationPanelPopoverProps {
  items: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  missingTables: string[];
  errorMsg: string | null;
  isConfirmClear: boolean;
  onToggleConfirmClear: () => void;
  onMarkAllRead: () => void;
  onConfirmClearAll: () => void;
  onRetry: () => void;
  onOpenItem: (item: AppNotification) => void;
  onDeleteItem: (item: AppNotification) => void;
}

export function NotificationPanelPopover({
  items,
  unreadCount,
  isLoading,
  missingTables,
  errorMsg,
  isConfirmClear,
  onToggleConfirmClear,
  onMarkAllRead,
  onConfirmClearAll,
  onRetry,
  onOpenItem,
  onDeleteItem,
}: NotificationPanelPopoverProps) {
  return (
    <div
      role="dialog"
      aria-label="Notification center"
      className="hp-fade-up fixed right-4 top-16 z-50 w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border-main bg-bg-card shadow-[var(--shadow-card)] sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-[390px]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border-main bg-bg-secondary px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-text-main">Notifications</h2>
          {unreadCount > 0 && (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-primary">
              {unreadCount} unread
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={onMarkAllRead}
            title="Mark all as read"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main disabled:opacity-40"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mark all
          </button>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onToggleConfirmClear}
            title="Clear all notifications"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-danger-bg hover:text-danger-text disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {isConfirmClear && (
        <div className="flex items-center justify-between gap-2 border-b border-danger-border bg-danger-bg px-4 py-2 text-xs text-danger-text">
          <span>Delete all notifications?</span>
          <div className="flex gap-1.5">
            <button type="button" onClick={onConfirmClearAll} className="rounded-md bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-500">
              Confirm
            </button>
            <button type="button" onClick={onToggleConfirmClear} className="rounded-md border border-danger-border px-2 py-1 hover:bg-bg-card">
              Cancel
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center justify-between gap-2 border-b border-danger-border bg-danger-bg px-4 py-2 text-xs text-danger-text">
          <span>{errorMsg}</span>
          <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold underline">
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}

      <div className="max-h-[380px] overflow-y-auto divide-y divide-border-main">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-lg bg-bg-secondary" />
            ))}
          </div>
        ) : missingTables.length > 0 ? (
          <div className="p-6 text-center text-xs text-text-secondary">
            Run Supabase migrations (<code className="font-mono">0003</code>–<code className="font-mono">0006</code>) to enable persistent notifications.
          </div>
        ) : items.length > 0 ? (
          <ul className="divide-y divide-border-main">
            {items.map((item) => (
              <NotificationItemRow key={item.id} item={item} onOpen={onOpenItem} onDelete={onDeleteItem} />
            ))}
          </ul>
        ) : (
          <div className="px-6 py-10 text-center">
            <Bell className="mx-auto mb-2 h-6 w-6 text-text-muted" aria-hidden="true" />
            <p className="text-sm font-medium text-text-main">All caught up</p>
            <p className="mt-1 text-xs text-text-secondary">
              Team invitations, task assignments, and hackathon reminders will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
