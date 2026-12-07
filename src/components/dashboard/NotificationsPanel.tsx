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
      className="hp-fade-up hp-stagger-4 flex flex-col rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 id="notifications-heading" className="text-lg font-bold text-[#F4F5F2]">
            Notifications
          </h2>
          <p className="text-xs text-[#A5B0AA]">Invitations, task assignments, and reminders.</p>
        </div>

        {notifications.length > 4 && (
          <button
            type="button"
            onClick={() => setIsShowingAll((prev) => !prev)}
            className="min-h-[44px] px-2 text-xs font-semibold text-[#62E6AE] hover:text-[#9BEBC7]"
          >
            {isShowingAll ? "Show Less" : "View All"}
          </button>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="mb-3 rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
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
                  "flex min-h-[56px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 hover:border-[#62E6AE]/45",
                  item.isRead
                    ? "border-[#9BEBC7]/12 bg-[#0B1511]/60"
                    : "border-[#62E6AE]/35 bg-[#0B1511]"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    item.isRead ? "bg-[#A5B0AA]/35" : "bg-[#62E6AE]"
                  )}
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-medium text-[#F4F5F2]">{item.title}</p>
                  <p className="text-xs text-[#A5B0AA]">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#9BEBC7]/15 bg-[#0B1511]/55 px-4 py-8 text-center">
          <Bell className="mb-2.5 h-6 w-6 text-[#62E6AE]/80" aria-hidden="true" />
          <p className="text-sm font-medium text-[#F4F5F2]">No notifications yet</p>
          <p className="mt-1 text-xs text-[#A5B0AA]">
            Team invitations and task updates for your account appear here.
          </p>
        </div>
      )}
    </section>
  );
}
