"use client";

import Link from "next/link";
import { LogOut, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCOUNT_NAV_ITEMS, MAIN_NAV_ITEMS } from "./nav-config";
import { SidebarNavItem } from "./SidebarNavItem";

interface AppSidebarProps {
  pathname: string;
  isCollapsed: boolean;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export function AppSidebar({
  pathname,
  isCollapsed,
  isLoggingOut,
  onLogout,
}: AppSidebarProps) {
  return (
    <aside
      aria-label="Workspace Sidebar"
      className={cn(
        "hidden shrink-0 flex-col border-r border-[#9BEBC7]/12 bg-[#0B1511]/95 transition-[width] duration-300 ease-out lg:flex",
        isCollapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-[#9BEBC7]/12 px-4",
          isCollapsed && "justify-center px-0"
        )}
      >
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-[#F4F5F2]"
          title={isCollapsed ? "HackPrep" : undefined}
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#62E6AE]/35 bg-[#101B16] text-[#62E6AE]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          {!isCollapsed && <span>HackPrep</span>}
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
        <div className="space-y-6">
          <div>
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#A5B0AA]">
                Workspace
              </p>
            )}
            <nav aria-label="Main Modules" className="space-y-1">
              {MAIN_NAV_ITEMS.map((item) => (
                <SidebarNavItem
                  key={item.href}
                  item={item}
                  isActive={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                  isCollapsed={isCollapsed}
                />
              ))}
            </nav>
          </div>

          <div className="border-t border-[#9BEBC7]/10 pt-4">
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#A5B0AA]">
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

        <div className="border-t border-[#9BEBC7]/10 pt-3">
          <Link
            href="/logout"
            title={isCollapsed ? "Logout" : undefined}
            className={cn(
              "group relative flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#A5B0AA] transition-colors duration-150 hover:bg-[#101B16] hover:text-[#F4F5F2]",
              isCollapsed && "justify-center px-0"
            )}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            {!isCollapsed && <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>}
          </Link>
        </div>
      </div>
    </aside>
  );
}
