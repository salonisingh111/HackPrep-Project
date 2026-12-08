"use client";

import Link from "next/link";
import { Bell, Menu, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { ProfileDropdown } from "./ProfileDropdown";

interface TopHeaderProps {
  pageTitle: string;
  userName: string;
  userEmail: string;
  isSidebarCollapsed: boolean;
  unreadNotificationsCount: number;
  searchQuery?: string;
  isLoggingOut: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileDrawer: () => void;
  onSearchChange?: (value: string) => void;
  onLogout: () => void;
}

export function TopHeader({
  pageTitle,
  userName,
  userEmail,
  isSidebarCollapsed,
  unreadNotificationsCount,
  searchQuery,
  isLoggingOut,
  onToggleDesktopSidebar,
  onOpenMobileDrawer,
  onSearchChange,
  onLogout,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-main bg-bg-main/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onOpenMobileDrawer}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-main transition-colors duration-150 hover:border-accent-primary/50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggleDesktopSidebar}
          className="hidden h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-secondary transition-colors duration-150 hover:border-accent-primary/50 hover:text-text-main lg:inline-flex"
        >
          {isSidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-text-muted sm:inline">HackPrep</span>
          <span className="hidden text-text-muted/60 sm:inline" aria-hidden="true">/</span>
          <span className="truncate font-semibold text-text-main">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {onSearchChange && (
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search dashboard projects and tasks"
              placeholder="Search projects or tasks..."
              value={searchQuery ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-11 w-56 rounded-lg border border-border-main bg-input-bg pl-9 pr-3 text-sm text-text-main placeholder:text-text-muted transition-colors duration-150 focus:border-accent-primary focus:outline-none xl:w-64"
            />
          </div>
        )}

        <ThemeSwitcher compact />

        <Link
          href="/dashboard#notifications"
          aria-label={unreadNotificationsCount > 0 ? `${unreadNotificationsCount} unread notifications` : "Notifications"}
          className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-secondary transition-colors duration-150 hover:border-accent-primary/50 hover:text-text-main"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadNotificationsCount > 0 && (
            <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent-primary" />
          )}
        </Link>

        <ProfileDropdown userName={userName} userEmail={userEmail} isLoggingOut={isLoggingOut} onLogout={onLogout} />
      </div>
    </header>
  );
}
