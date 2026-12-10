"use client";

import Link from "next/link";
import { LogOut, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCOUNT_NAV_ITEMS, MAIN_NAV_ITEMS } from "./nav-config";
import { SidebarNavGroup } from "./SidebarNavGroup";
import { SidebarNavItem } from "./SidebarNavItem";

interface AppSidebarProps {
  pathname: string;
  isCollapsed: boolean;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export function AppSidebar({ pathname, isCollapsed, isLoggingOut, onLogout }: AppSidebarProps) {
  return (
    <aside
      aria-label="Workspace Sidebar"
      className={cn(
        "hidden flex-col border-r border-border-main bg-bg-secondary transition-[width] duration-300 ease-out lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:h-screen",
        isCollapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-border-main px-4",
          isCollapsed && "justify-center px-0"
        )}
      >
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-text-main"
          title={isCollapsed ? "HackPrep" : undefined}
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent-primary/35 bg-bg-card text-accent-primary">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          {!isCollapsed && <span>HackPrep</span>}
        </Link>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          {!isCollapsed && (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Workspace
            </p>
          )}
          <nav aria-label="Main Modules" className="space-y-1">
            {MAIN_NAV_ITEMS.map((item) =>
              item.subItems?.length ? (
                <SidebarNavGroup
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  isCollapsed={isCollapsed}
                />
              ) : (
                <SidebarNavItem
                  key={item.href}
                  item={item}
                  isActive={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                  isCollapsed={isCollapsed}
                />
              )
            )}
          </nav>
        </div>

        <div className="border-t border-border-main pt-4">
          {!isCollapsed && (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Account
            </p>
          )}
          <nav aria-label="Account Settings" className="space-y-1">
            {ACCOUNT_NAV_ITEMS.map((item) => (
              <SidebarNavItem
                key={item.href}
                item={item}
                isActive={pathname === item.href}
                isCollapsed={isCollapsed}
              />
            ))}
          </nav>
        </div>
      </div>

      <div className="shrink-0 border-t border-border-main px-3 py-3">
        <button
          type="button"
          onClick={onLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={cn(
            "group relative flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
            isCollapsed && "justify-center px-0"
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>}
        </button>
      </div>
    </aside>
  );
}
