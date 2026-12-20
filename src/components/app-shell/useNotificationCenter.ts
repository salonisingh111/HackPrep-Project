"use client";

import * as React from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { NOTIFICATIONS_UPDATED_EVENT } from "@/lib/notifications/client";
import type { AppNotification } from "@/lib/notifications/server";

export function useNotificationCenter(initialUnreadCount: number) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [items, setItems] = React.useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(initialUnreadCount);
  const [missingTables, setMissingTables] = React.useState<string[]>([]);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const fetchNotifications = React.useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed");
      const json = (await res.json()) as {
        data: { notifications: AppNotification[]; unreadCount: number; missingTables: string[] } | null;
      };
      if (json.data) {
        setItems(json.data.notifications);
        setUnreadCount(json.data.unreadCount);
        setMissingTables(json.data.missingTables ?? []);
      }
    } catch {
      setErrorMsg("Could not load notifications.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchNotifications();
    const onRefreshSignal = () => void fetchNotifications();
    window.addEventListener("focus", onRefreshSignal);
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, onRefreshSignal);
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      ? supabase
          .channel("notifications-realtime-feed")
          .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => {
            void fetchNotifications();
          })
          .subscribe()
      : null;

    return () => {
      window.removeEventListener("focus", onRefreshSignal);
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, onRefreshSignal);
      if (supabase && channel) void supabase.removeChannel(channel);
    };
  }, [fetchNotifications]);

  const runOptimistic = async (
    apply: () => void,
    request: () => Promise<Response>,
    failMessage: string
  ) => {
    const prevItems = items;
    const prevUnread = unreadCount;
    apply();
    try {
      const res = await request();
      if (!res.ok) throw new Error("Failed");
      return true;
    } catch {
      setItems(prevItems);
      setUnreadCount(prevUnread);
      setErrorMsg(failMessage);
      return false;
    }
  };

  const markRead = (item: AppNotification) =>
    item.isRead
      ? Promise.resolve(true)
      : runOptimistic(
          () => {
            setItems((cur) => cur.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
            setUnreadCount((c) => Math.max(0, c - 1));
          },
          () => fetch(`/api/notifications/${encodeURIComponent(item.id)}`, { method: "PATCH" }),
          "Failed to mark notification as read."
        );

  const deleteOne = (item: AppNotification) =>
    runOptimistic(
      () => {
        setItems((cur) => cur.filter((n) => n.id !== item.id));
        if (!item.isRead) setUnreadCount((c) => Math.max(0, c - 1));
      },
      () => fetch(`/api/notifications/${encodeURIComponent(item.id)}`, { method: "DELETE" }),
      "Failed to delete notification."
    );

  const markAllRead = () =>
    runOptimistic(
      () => {
        setItems((cur) => cur.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      },
      () =>
        fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "mark_all_read" }),
        }),
      "Failed to mark all notifications as read."
    );

  const clearAll = () =>
    runOptimistic(
      () => {
        setItems([]);
        setUnreadCount(0);
      },
      () =>
        fetch("/api/notifications", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirm: true }),
        }),
      "Failed to clear notifications."
    );

  return {
    items,
    unreadCount,
    isLoading,
    missingTables,
    errorMsg,
    fetchNotifications,
    markRead,
    deleteOne,
    markAllRead,
    clearAll,
  };
}
