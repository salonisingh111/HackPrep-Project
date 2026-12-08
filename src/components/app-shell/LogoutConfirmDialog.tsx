"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
  onOpenChange: (open: boolean) => void;
}

export function LogoutConfirmDialog({
  isOpen,
  userEmail,
  onOpenChange,
}: LogoutConfirmDialogProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleConfirm = async () => {
    setErrorMsg(null);
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setErrorMsg("Unable to complete sign out. Please try again.");
        setIsLoggingOut(false);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut().catch(() => undefined);
      }

      onOpenChange(false);
      router.replace("/");
      router.refresh();
    } catch {
      setErrorMsg("Network error while signing out. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isLoggingOut && onOpenChange(open)}>
      <DialogContent className="max-w-md p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <LogOut className="h-5 w-5 text-accent-primary" aria-hidden="true" />
            Sign out of HackPrep?
          </DialogTitle>
          <DialogDescription>
            You are signed in as <span className="font-medium text-text-main">{userEmail}</span>. Confirming will end your session and return you to the login page.
          </DialogDescription>
        </DialogHeader>

        {errorMsg && (
          <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            disabled={isLoggingOut}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" disabled={isLoggingOut} onClick={handleConfirm}>
            {isLoggingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Logging out...
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Confirm Logout
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
