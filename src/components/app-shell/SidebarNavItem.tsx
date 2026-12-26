"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { AppNavItem } from "./nav-config";

interface SidebarNavItemProps {
  item: AppNavItem;
  isActive: boolean;
  isCollapsed: boolean;
  onNavigate?: (label: string, href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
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
      onClick={(e) => onNavigate?.(item.label, item.href, e)}
      title={isCollapsed ? item.label : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150",
        isCollapsed && "justify-center px-0",
        isActive
          ? "bg-nav-active text-text-main font-semibold"
          : "text-text-secondary hover:bg-bg-elevated/70 hover:text-text-main"
      )}
    >
      <Icon
        className={cn(
          "h-[18px] w-[18px] shrink-0 transition-colors duration-150",
          isActive ? "text-text-main" : "text-text-secondary group-hover:text-text-main"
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
