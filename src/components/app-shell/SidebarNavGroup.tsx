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
  onNavigate?: (label: string, href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function SidebarNavGroup({ item, pathname, isCollapsed, onNavigate }: SidebarNavGroupProps) {
  const Icon = item.icon;
  const subItems = item.subItems ?? [];
  const rootRef = React.useRef<HTMLDivElement>(null);
  const isRouteActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const [isOpen, setIsOpen] = React.useState(isRouteActive);

  React.useEffect(() => {
    if (isRouteActive) setIsOpen(true);
  }, [isRouteActive]);

  React.useEffect(() => {
    if (!isCollapsed || !isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isCollapsed, isOpen]);

  const showExpandedSub = !isCollapsed && isOpen;
  const showCollapsedFlyout = isCollapsed && isOpen;

  const renderSubLinks = (isFlyout: boolean) => (
    <ul className={isFlyout ? "space-y-0.5" : "mt-1 ml-4 space-y-1 border-l border-border-main pl-3"}>
      {subItems.map((sub) => {
        const SubIcon = sub.icon;
        const isSubActive = pathname === sub.href || pathname.startsWith(`${sub.href}/`);
        return (
          <li key={sub.href}>
            <Link
              href={sub.href}
              onClick={(e) => {
                if (isCollapsed) setIsOpen(false);
                onNavigate?.(sub.label, sub.href, e);
              }}
              aria-current={isSubActive ? "page" : undefined}
              className={cn(
                "flex min-h-[40px] items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                isSubActive
                  ? "bg-[var(--nav-active-bg)] text-[var(--nav-active-fg)] font-semibold shadow-xs"
                  : "text-text-main/85 hover:bg-[var(--nav-hover-bg)] hover:text-text-main"
              )}
            >
              <SubIcon className={cn("h-3.5 w-3.5 shrink-0", isSubActive ? "text-[var(--nav-active-fg)]" : "text-text-main/75")} aria-hidden="true" />
              <span className="truncate">{sub.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((prev) => !prev)}
        title={isCollapsed ? item.label : undefined}
        className={cn(
          "group relative flex min-h-[44px] w-full items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
          isCollapsed ? "justify-center px-0" : "justify-between gap-2",
          isRouteActive
            ? "bg-[var(--nav-hover-bg)] text-text-main font-semibold"
            : "text-text-main/85 hover:bg-[var(--nav-hover-bg)] hover:text-text-main"
        )}
      >
        <span className={cn("flex items-center gap-3 min-w-0", isCollapsed && "justify-center")}>
          <Icon
            className={cn(
              "h-[18px] w-[18px] shrink-0 transition-colors duration-150",
              isRouteActive ? "text-accent-primary" : "text-text-main/75 group-hover:text-text-main"
            )}
            aria-hidden="true"
          />
          {!isCollapsed && <span className="truncate">{item.label}</span>}
        </span>

        {!isCollapsed && (
          <ChevronDown
            className={cn("h-4 w-4 shrink-0 transition-transform duration-150", isOpen && "rotate-180")}
            aria-hidden="true"
          />
        )}

        {isCollapsed && !isOpen && (
          <span
            role="tooltip"
            className="pointer-events-none absolute left-[72px] z-50 whitespace-nowrap rounded-md border border-border-main bg-bg-card px-2.5 py-1 text-xs font-medium text-text-main opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100"
          >
            {item.label}
          </span>
        )}
      </button>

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
