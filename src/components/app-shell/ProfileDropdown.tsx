"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";

interface ProfileDropdownProps {
  userName: string;
  userEmail: string;
  isLoggingOut: boolean;
  onLogout: () => void;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "H";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileDropdown({
  userName,
  userEmail,
  isLoggingOut,
  onLogout,
}: ProfileDropdownProps) {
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
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#9BEBC7]/15 bg-[#101B16] px-2.5 text-sm text-[#F4F5F2] transition-colors duration-150 hover:border-[#62E6AE]/45"
      >
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#62E6AE]/20 text-xs font-bold text-[#62E6AE]">
          {initials}
        </span>
        <span className="hidden max-w-[120px] truncate text-xs font-medium sm:inline">
          {userName || userEmail}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-[#A5B0AA]" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[#9BEBC7]/20 bg-[#101B16] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
        >
          <div className="border-b border-[#9BEBC7]/10 px-3 py-2">
            <p className="truncate text-xs font-semibold text-[#F4F5F2]">{userName || "Builder"}</p>
            <p className="truncate text-[11px] text-[#A5B0AA]">{userEmail}</p>
          </div>

          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="mt-1 flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm text-[#A5B0AA] transition-colors duration-150 hover:bg-[#0B1511] hover:text-[#F4F5F2]"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            My Profile
          </Link>

          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm text-[#A5B0AA] transition-colors duration-150 hover:bg-[#0B1511] hover:text-[#F4F5F2]"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Settings
          </Link>

          <Link
            href="/logout"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-sm text-[#A5B0AA] transition-colors duration-150 hover:bg-[#0B1511] hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Link>
        </div>
      )}
    </div>
  );
}
