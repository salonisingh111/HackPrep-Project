"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppNavItem } from "./nav-config";

interface SidebarNavGroupProps {
  item: AppNavItem;
  pathname: string;
  isCollapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavGroup({ item, pathname, isCollapsed, onNavigate }: SidebarNavGroupProps) {
  const Icon = item.icon;
  const subItems = item.subItems ?? [];
  const isRouteActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const [isOpen, setIsOpen] = React.useState(isRouteActive);
  const [isHovered, setIsHovered] = React.useState(false);

  React.useEffect(() => {
    if (isRouteActive) setIsOpen(true);
  }, [isRouteActive]);

  const showExpandedSub = !isCollapsed && (isOpen || isHovered || isRouteActive);
  const showCollapsedFlyout = isCollapsed && (isHovered || isOpen);

  const renderSubLinks = (isFlyout: boolean) => (
    <ul className={isFlyout ? "space-y-0.5" : "mt-1 ml-4 space-y-1 border-l border-border-main pl-3"}>
      {subItems.map((sub) => {
        const SubIcon = sub.icon;
        const isSubActive = pathname === sub.href;
        return (
          <li key={sub.href}>
            <Link
              href={sub.href}
              onClick={() => {
                setIsHovered(false);
                onNavigate?.();
              }}
              aria-current={isSubActive ? "page" : undefined}
              className={cn(
                "flex min-h-[40px] items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSubActive
                  ? "bg-accent-soft text-accent-primary"
                  : "text-text-secondary hover:bg-bg-elevated hover:text-text-main"
              )}
            >
              <SubIcon className="h-3.5 w-3.5 shrink-0 text-accent-primary" aria-hidden="true" />
              <span className="truncate">{sub.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={cn(
          "group relative flex min-h-[44px] items-center rounded-lg transition-colors duration-150",
          isCollapsed ? "justify-center px-0" : "justify-between pr-1",
          isRouteActive ? "bg-accent-soft text-accent-primary" : "text-text-secondary hover:bg-bg-elevated hover:text-text-main"
        )}
      >
        {isRouteActive && (
          <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-accent-primary" />
        )}

        <Link
          href={item.href}
          onClick={() => {
            setIsOpen((prev) => !prev);
            onNavigate?.();
          }}
          title={isCollapsed ? item.label : undefined}
          aria-current={pathname === item.href ? "page" : undefined}
          className={cn(
            "flex min-h-[44px] flex-1 items-center gap-3 rounded-lg px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
            isCollapsed && "justify-center px-0"
          )}
        >
          <Icon
            className={cn(
              "h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:scale-105",
              isRouteActive ? "text-accent-primary" : "text-text-secondary group-hover:text-accent-primary"
            )}
            aria-hidden="true"
          />
          {!isCollapsed && <span className="truncate">{item.label}</span>}
        </Link>

        {!isCollapsed && (
          <button
            type="button"
            aria-expanded={showExpandedSub}
            aria-label={`Toggle ${item.label} sub-modules`}
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-150 hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-150", showExpandedSub && "rotate-180")} aria-hidden="true" />
          </button>
        )}
      </div>

      {showExpandedSub && renderSubLinks(false)}

      {showCollapsedFlyout && (
        <div className="absolute left-[68px] top-0 z-50 w-52 rounded-xl border border-border-main bg-bg-card p-1.5 shadow-[var(--shadow-card)]">
          <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            {item.label}
          </p>
          {renderSubLinks(true)}
        </div>
      )}
    </div>
  );
}
