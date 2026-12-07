"use client";

import Link from "next/link";
import { LogOut, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCOUNT_NAV_ITEMS, MAIN_NAV_ITEMS } from "./nav-config";
import { SidebarNavItem } from "./SidebarNavItem";

interface MobileSidebarDrawerProps {
  isOpen: boolean;
  pathname: string;
  isLoggingOut: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function MobileSidebarDrawer({
  isOpen,
  pathname,
  isLoggingOut,
  onClose,
  onLogout,
}: MobileSidebarDrawerProps) {
  return (
    <div
      aria-hidden={!isOpen}
      className={cn(
        "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
      />

      <aside
        aria-label="Mobile Navigation"
        className={cn(
          "relative z-10 flex h-full w-64 flex-col border-r border-[#9BEBC7]/15 bg-[#0B1511] transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#9BEBC7]/12 px-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold text-[#F4F5F2]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#62E6AE]/35 bg-[#101B16] text-[#62E6AE]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>HackPrep</span>
          </Link>

          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#A5B0AA] hover:bg-[#101B16] hover:text-[#F4F5F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
          <div className="space-y-6">
            <nav className="space-y-1">
              {MAIN_NAV_ITEMS.map((item) => (
                <SidebarNavItem
                  key={item.href}
                  item={item}
                  isActive={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                  isCollapsed={false}
                  onNavigate={onClose}
                />
              ))}
            </nav>

            <div className="border-t border-[#9BEBC7]/10 pt-4">
              <nav className="space-y-1">
                {ACCOUNT_NAV_ITEMS.map((item) => (
                  <SidebarNavItem
                    key={item.href}
                    item={item}
                    isActive={pathname === item.href}
                    isCollapsed={false}
                    onNavigate={onClose}
                  />
                ))}
              </nav>
            </div>
          </div>

          <Link
            href="/logout"
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#A5B0AA] hover:bg-[#101B16] hover:text-[#F4F5F2]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}
