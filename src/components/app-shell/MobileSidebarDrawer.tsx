"use client";

import Link from "next/link";
import { LogOut, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCOUNT_NAV_ITEMS, MAIN_NAV_ITEMS } from "./nav-config";
import { SidebarNavGroup } from "./SidebarNavGroup";
import { SidebarNavItem } from "./SidebarNavItem";

interface MobileSidebarDrawerProps {
  isOpen: boolean;
  pathname: string;
  isLoggingOut: boolean;
  onClose: () => void;
  onNavigateModule?: (label: string, href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
  onLogout: () => void;
}

export function MobileSidebarDrawer({
  isOpen,
  pathname,
  isLoggingOut,
  onClose,
  onNavigateModule,
  onLogout,
}: MobileSidebarDrawerProps) {
  return (
    <div
      aria-hidden={!isOpen}
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-200 lg:hidden",
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-xs" />

      <aside
        aria-label="Mobile Navigation"
        className={cn(
          "relative z-10 flex h-full w-64 flex-col border-r border-border-main bg-bg-secondary transition-transform duration-200 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-divider px-4">
          <Link
            href="/dashboard"
            onClick={(e) => { onClose(); onNavigateModule?.("Dashboard", "/dashboard", e); }}
            className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold text-text-main"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-primary/35 bg-bg-card text-accent-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>HackPrep</span>
          </Link>

          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-text-main"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          <nav className="space-y-1">
            {MAIN_NAV_ITEMS.map((item) =>
              item.subItems?.length ? (
                <SidebarNavGroup
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  isCollapsed={false}
                  onNavigate={(lbl, href, e) => { onClose(); onNavigateModule?.(lbl, href, e); }}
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
                  isCollapsed={false}
                  onNavigate={(lbl, href, e) => { onClose(); onNavigateModule?.(lbl, href, e); }}
                />
              )
            )}
          </nav>

          <div className="border-t border-border-main pt-4">
            <nav className="space-y-1">
              {ACCOUNT_NAV_ITEMS.map((item) => (
                <SidebarNavItem
                  key={item.href}
                  item={item}
                  isActive={pathname === item.href}
                  isCollapsed={false}
                  onNavigate={(lbl, href, e) => { onClose(); onNavigateModule?.(lbl, href, e); }}
                />
              ))}
            </nav>
          </div>
        </div>

        <div className="shrink-0 border-t border-border-main px-3 py-3">
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
