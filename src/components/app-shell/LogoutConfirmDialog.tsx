"use client";

import * as React from "react";
import { Loader2, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LogoutConfirmDialogProps {
  isOpen: boolean;
  userEmail: string;
  userName?: string;
  onOpenChange: (open: boolean) => void;
}

function getAccountInitials(userName: string | undefined, userEmail: string): string {
  const source = (userName ?? "").trim() || userEmail.split("@")[0] || "H";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function LogoutConfirmDialog({
  isOpen,
  userEmail,
  userName,
  onOpenChange,
}: LogoutConfirmDialogProps) {
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleConfirm = async () => {
    setErrorMsg(null);
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) {
        setErrorMsg("Unable to complete sign out. Please try again.");
        setIsLoggingOut(false);
        return;
      }

      try {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          await supabase.auth.signOut();
        }
      } catch {
        // App session cookie is already cleared; proceed with navigation.
      }

      onOpenChange(false);
      window.location.assign("/");
    } catch {
      setErrorMsg("Network error while signing out. Check that the server is running and try again.");
      setIsLoggingOut(false);
    }
  };

  const initials = getAccountInitials(userName, userEmail);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isLoggingOut && onOpenChange(open)}>
      <DialogContent className="hp-modal-pop max-w-[440px] p-6 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accent-primary/25 bg-accent-soft text-accent-primary">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </span>

          <DialogHeader className="items-center space-y-2 pb-5">
            <DialogTitle className="text-xl font-bold tracking-tight">
              Sign out of HackPrep?
            </DialogTitle>
            <DialogDescription className="max-w-xs leading-relaxed">
              Your active session will end safely and you will return to the HackPrep login screen.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border-main bg-bg-secondary px-4 py-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-primary">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-text-muted">Active workspace account</p>
            <p className="truncate text-sm font-semibold text-text-main">{userEmail}</p>
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">
            {errorMsg}
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border-main pt-5 sm:grid-cols-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isLoggingOut}
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Stay Signed In
          </Button>
          <Button
            type="button"
            disabled={isLoggingOut}
            onClick={handleConfirm}
            className="w-full"
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing Out...
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
