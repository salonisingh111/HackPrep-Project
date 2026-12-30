"use client";

import Link from "next/link";
import { HelpCircle, Home, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { NotificationCenter } from "./NotificationCenter";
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
  isLoggingOut,
  onToggleDesktopSidebar,
  onOpenMobileDrawer,
  onLogout,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-divider bg-header-bg px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onOpenMobileDrawer}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-main transition-colors duration-150 hover:bg-bg-elevated lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggleDesktopSidebar}
          className="hidden h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main lg:hidden"
        >
          {isSidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>

        <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
          <span className="hidden text-text-muted sm:inline">HackPrep</span>
          <span className="hidden text-text-muted/60 sm:inline" aria-hidden="true">/</span>
          <span className="inline-flex items-center gap-1.5 truncate font-semibold text-text-main">
            <Home className="h-3.5 w-3.5 text-text-main" aria-hidden="true" />
            {pageTitle}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/help"
          aria-label="Help & Support"
          title="Help & Support"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-main bg-bg-card text-text-secondary transition-colors duration-150 hover:border-accent-primary/45 hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </Link>
        <ThemeSwitcher compact />
        <NotificationCenter initialUnreadCount={unreadNotificationsCount} />
        <ProfileDropdown userName={userName} userEmail={userEmail} isLoggingOut={isLoggingOut} onLogout={onLogout} />
      </div>
    </header>
  );
}
