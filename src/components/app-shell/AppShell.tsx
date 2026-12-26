"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NavigationLoader } from "@/components/ui/NavigationLoader";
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
  pageTitle, userName, userEmail, unreadNotificationsCount = 0, searchQuery, onSearchChange, children,
}: AppShellProps) {
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = React.useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = React.useState(false);
  const [navState, setNavState] = React.useState<{ isOpen: boolean; label: string; isSlow: boolean }>({
    isOpen: false, label: "", isSlow: false,
  });
  const slowTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearNavLoader = React.useCallback(() => {
    if (slowTimerRef.current) { clearTimeout(slowTimerRef.current); slowTimerRef.current = null; }
    setNavState({ isOpen: false, label: "", isSlow: false });
  }, []);

  React.useEffect(() => {
    clearNavLoader();
  }, [pathname, clearNavLoader]);

  React.useEffect(() => () => { if (slowTimerRef.current) clearTimeout(slowTimerRef.current); }, []);

  const handleNavigateModule = (label: string, href: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || pathname === href) return;
    if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
    setNavState({ isOpen: true, label, isSlow: false });
    slowTimerRef.current = setTimeout(() => {
      setNavState((cur) => (cur.isOpen ? { ...cur, isSlow: true } : cur));
    }, 5000);
  };

  return (
    <div className="flex min-h-screen w-full bg-bg-main text-text-main">
      <AppSidebar
        pathname={pathname}
        isCollapsed={isSidebarCollapsed}
        isLoggingOut={false}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onNavigateModule={handleNavigateModule}
        onLogout={() => setIsLogoutOpen(true)}
      />

      <MobileSidebarDrawer
        isOpen={isMobileDrawerOpen}
        pathname={pathname}
        isLoggingOut={false}
        onClose={() => setIsMobileDrawerOpen(false)}
        onNavigateModule={handleNavigateModule}
        onLogout={() => { setIsMobileDrawerOpen(false); setIsLogoutOpen(true); }}
      />

      <div className={cn("flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out", isSidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-64")}>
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

      <NavigationLoader
        isOpen={navState.isOpen}
        title={navState.label ? `Opening ${navState.label}` : "Opening module"}
        stageText={navState.label ? `Loading ${navState.label} workspace...` : "Loading..."}
        isSlow={navState.isSlow}
        onCancel={clearNavLoader}
        onStay={clearNavLoader}
      />

      <LogoutConfirmDialog isOpen={isLogoutOpen} userEmail={userEmail} userName={userName} onOpenChange={setIsLogoutOpen} />
    </div>
  );
}
