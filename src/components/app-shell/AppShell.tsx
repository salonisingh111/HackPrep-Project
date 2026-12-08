"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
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
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-bg-main text-text-main">
      <AppSidebar
        pathname={pathname}
        isCollapsed={isSidebarCollapsed}
        isLoggingOut={isLoggingOut}
      />

      <MobileSidebarDrawer
        isOpen={isMobileDrawerOpen}
        pathname={pathname}
        isLoggingOut={isLoggingOut}
        onClose={() => setIsMobileDrawerOpen(false)}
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
          isLoggingOut={isLoggingOut}
          onToggleDesktopSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
          onSearchChange={onSearchChange}
          onLogout={handleLogout}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
