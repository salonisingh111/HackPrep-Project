"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { AppNavItem } from "./nav-config";

interface SidebarNavItemProps {
  item: AppNavItem;
  isActive: boolean;
  isCollapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavItem({
  item,
  isActive,
  isCollapsed,
  onNavigate,
}: SidebarNavItemProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={isCollapsed ? item.label : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150",
        isCollapsed && "justify-center px-0",
        isActive
          ? "bg-accent-soft text-accent-primary"
          : "text-text-secondary hover:bg-bg-elevated hover:text-text-main"
      )}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-accent-primary"
        />
      )}

      <Icon
        className={cn(
          "h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:scale-105",
          isActive ? "text-accent-primary" : "text-text-secondary group-hover:text-accent-primary"
        )}
        aria-hidden="true"
      />

      {!isCollapsed && <span className="truncate">{item.label}</span>}

      {isCollapsed && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-[72px] z-50 whitespace-nowrap rounded-md border border-border-main bg-bg-card px-2.5 py-1 text-xs font-medium text-text-main opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100"
        >
          {item.label}
        </span>
      )}
    </Link>
  );
}
