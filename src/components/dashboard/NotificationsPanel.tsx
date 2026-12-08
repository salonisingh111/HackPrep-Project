"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import type { DashboardNotification } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

interface NotificationsPanelProps {
  notifications: DashboardNotification[];
  errorMessage: string | null;
  onMarkReadAndOpen: (notification: DashboardNotification) => void;
}

export function NotificationsPanel({
  notifications,
  errorMessage,
  onMarkReadAndOpen,
}: NotificationsPanelProps) {
  const router = useRouter();
  const [isShowingAll, setIsShowingAll] = React.useState(false);
  const visibleList = isShowingAll ? notifications : notifications.slice(0, 4);

  return (
    <section
      id="notifications"
      aria-labelledby="notifications-heading"
      className="hp-fade-up hp-stagger-4 flex flex-col rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 id="notifications-heading" className="text-lg font-bold text-text-main">
            Notifications
          </h2>
          <p className="text-xs text-text-secondary">Invitations, task assignments, and reminders.</p>
        </div>

        {notifications.length > 4 && (
          <button
            type="button"
            onClick={() => setIsShowingAll((prev) => !prev)}
            className="min-h-[44px] px-2 text-xs font-semibold text-accent-primary hover:text-accent-secondary"
          >
            {isShowingAll ? "Show Less" : "View All"}
          </button>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="mb-3 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">
          {errorMessage}
        </p>
      )}

      {visibleList.length > 0 ? (
        <ul className="space-y-2.5">
          {visibleList.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  onMarkReadAndOpen(item);
                  router.push(item.href || "/dashboard");
                }}
                className={cn(
                  "flex min-h-[56px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 hover:border-accent-primary/45",
                  item.isRead
                    ? "border-border-main bg-bg-secondary/60"
                    : "border-accent-primary/40 bg-bg-secondary"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    item.isRead ? "bg-text-muted/40" : "bg-accent-primary"
                  )}
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-medium text-text-main">{item.title}</p>
                  <p className="text-xs text-text-muted">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-main bg-bg-secondary/60 px-4 py-8 text-center">
          <Bell className="mb-2.5 h-6 w-6 text-accent-primary/80" aria-hidden="true" />
          <p className="text-sm font-medium text-text-main">No notifications yet</p>
          <p className="mt-1 text-xs text-text-muted">
            Team invitations and task updates for your account appear here.
          </p>
        </div>
      )}
    </section>
  );
}
