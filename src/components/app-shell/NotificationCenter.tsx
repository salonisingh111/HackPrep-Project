"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { NotificationPanelPopover } from "./NotificationPanelPopover";
import { useNotificationCenter } from "./useNotificationCenter";

export function NotificationCenter({ initialUnreadCount = 0 }: { initialUnreadCount?: number }) {
  const router = useRouter();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isConfirmClear, setIsConfirmClear] = React.useState(false);
  const state = useNotificationCenter(initialUnreadCount);

  React.useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsConfirmClear(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setIsConfirmClear(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const badgeText = state.unreadCount > 99 ? "99+" : String(state.unreadCount);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={state.unreadCount > 0 ? `${state.unreadCount} unread notifications` : "Notifications"}
        onClick={() => {
          const next = !isOpen;
          setIsOpen(next);
          if (next) void state.fetchNotifications();
        }}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-secondary transition-colors duration-150 hover:border-accent-primary/50 hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {state.unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent-primary px-1 text-[10px] font-bold text-accent-primary-fg">
            {badgeText}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationPanelPopover
          items={state.items}
          unreadCount={state.unreadCount}
          isLoading={state.isLoading}
          missingTables={state.missingTables}
          errorMsg={state.errorMsg}
          isConfirmClear={isConfirmClear}
          onToggleConfirmClear={() => setIsConfirmClear((v) => !v)}
          onMarkAllRead={() => void state.markAllRead()}
          onConfirmClearAll={() => {
            setIsConfirmClear(false);
            void state.clearAll();
          }}
          onRetry={() => void state.fetchNotifications()}
          onOpenItem={(item) => {
            void state.markRead(item).then((ok) => {
              if (!ok) return;
              setIsOpen(false);
              if (item.href && item.href.startsWith("/")) router.push(item.href);
            });
          }}
          onDeleteItem={(item) => void state.deleteOne(item)}
        />
      )}
    </div>
  );
}
