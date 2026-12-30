"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, LogOut, Settings, User } from "lucide-react";

interface ProfileDropdownProps {
  userName: string;
  userEmail: string;
  isLoggingOut: boolean;
  onLogout: () => void;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "H";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function ProfileDropdown({ userName, userEmail, isLoggingOut, onLogout }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const initials = getInitials(userName, userEmail);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-1.5 text-sm text-text-main transition-colors duration-150 hover:bg-bg-elevated"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-main bg-bg-secondary text-xs font-semibold text-text-main">
          {initials}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border-main bg-bg-card p-1.5 shadow-[var(--shadow-card)]"
        >
          <div className="border-b border-border-main px-3 py-2">
            <p className="truncate text-xs font-semibold text-text-main">{userName || "Builder"}</p>
            <p className="truncate text-[11px] text-text-muted">{userEmail}</p>
          </div>

          <Link href="/profile" role="menuitem" onClick={() => setIsOpen(false)} className="mt-1 flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main">
            <User className="h-4 w-4" aria-hidden="true" />
            My Profile
          </Link>

          <Link href="/settings" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main">
            <Settings className="h-4 w-4" aria-hidden="true" />
            Settings
          </Link>

          <Link href="/help" role="menuitem" onClick={() => setIsOpen(false)} className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-text-main">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            Help &amp; Support
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-sm text-text-secondary transition-colors duration-150 hover:bg-bg-elevated hover:text-danger-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}
