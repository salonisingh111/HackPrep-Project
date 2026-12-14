"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
import { LogoutConfirmDialog } from "./LogoutConfirmDialog";
import { MobileSidebarDrawer } from "./MobileSidebarDrawer";
import { TopHeader } from "./TopHeader";

interface AppShellProps {
  pageTitle: string;
  userName: string;
  userEmail: string;
  unreadNotificationsCount?: number;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  children: React.ReactNode;
}

export function AppShell({
  pageTitle,
  userName,
  userEmail,
  unreadNotificationsCount = 0,
  searchQuery,
  onSearchChange,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = React.useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen w-full bg-bg-main text-text-main">
      <AppSidebar
        pathname={pathname}
        isCollapsed={isSidebarCollapsed}
        isLoggingOut={false}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onLogout={() => setIsLogoutOpen(true)}
      />

      <MobileSidebarDrawer
        isOpen={isMobileDrawerOpen}
        pathname={pathname}
        isLoggingOut={false}
        onClose={() => setIsMobileDrawerOpen(false)}
        onLogout={() => {
          setIsMobileDrawerOpen(false);
          setIsLogoutOpen(true);
        }}
      />

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out",
          isSidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-64"
        )}
      >
        <TopHeader
          pageTitle={pageTitle}
          userName={userName}
          userEmail={userEmail}
          isSidebarCollapsed={isSidebarCollapsed}
          unreadNotificationsCount={unreadNotificationsCount}
          searchQuery={searchQuery}
          isLoggingOut={false}
          onToggleDesktopSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
          onSearchChange={onSearchChange}
          onLogout={() => setIsLogoutOpen(true)}
        />

        <main className="hp-page-enter flex-1 px-4 py-[var(--shell-py,1.5rem)] sm:px-6 lg:px-[var(--shell-px,2rem)]">
          {children}
        </main>
      </div>

      <LogoutConfirmDialog
        isOpen={isLogoutOpen}
        userEmail={userEmail}
        userName={userName}
        onOpenChange={setIsLogoutOpen}
      />
    </div>
  );
}
