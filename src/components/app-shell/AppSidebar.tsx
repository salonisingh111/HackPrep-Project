"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Layers, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCOUNT_NAV_ITEMS, MAIN_NAV_ITEMS } from "./nav-config";
import { SidebarNavGroup } from "./SidebarNavGroup";
import { SidebarNavItem } from "./SidebarNavItem";

interface AppSidebarProps {
  pathname: string;
  isCollapsed: boolean;
  isLoggingOut: boolean;
  onToggleCollapse: () => void;
  onNavigateModule?: (label: string, href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
  onLogout: () => void;
}

export function AppSidebar({
  pathname,
  isCollapsed,
  isLoggingOut,
  onToggleCollapse,
  onNavigateModule,
  onLogout,
}: AppSidebarProps) {
  return (
    <aside
      aria-label="Workspace Sidebar"
      className={cn(
        "hidden flex-col border-r border-border-main bg-bg-secondary transition-[width] duration-300 ease-out lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:h-screen",
        isCollapsed ? "w-[76px]" : "w-64"
      )}
    >
      <button
        type="button"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={onToggleCollapse}
        className="hidden h-7 w-7 items-center justify-center rounded-full border border-border-main bg-bg-card text-text-secondary shadow-xs transition-colors duration-150 hover:text-text-main lg:inline-flex lg:absolute lg:-right-3.5 lg:top-12 lg:z-50"
      >
        {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      <div
        className={cn(
          "flex h-14 shrink-0 items-center px-4",
          isCollapsed && "justify-center px-0"
        )}
      >
        <Link
          href="/dashboard"
          onClick={(e) => onNavigateModule?.("Dashboard", "/dashboard", e)}
          className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-text-main"
          title={isCollapsed ? "HackPrep" : undefined}
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-text-main text-bg-card">
            <Layers className="h-4 w-4" aria-hidden="true" />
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
                  onNavigate={onNavigateModule}
                />
              ) : (
                <SidebarNavItem
                  key={item.href}
                  item={item}
                  isActive={
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`) ||
                    (item.href === "/project-workspace" && (pathname === "/workspace" || pathname.startsWith("/workspace/")))
                  }
                  isCollapsed={isCollapsed}
                  onNavigate={onNavigateModule}
                />
              )
            )}
          </nav>
        </div>

        <div className="border-t border-divider pt-4">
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
                onNavigate={onNavigateModule}
              />
            ))}
          </nav>
        </div>
      </div>

      <div className="shrink-0 border-t border-divider px-3 py-3">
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
