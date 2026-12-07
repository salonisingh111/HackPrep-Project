"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface LogoutConfirmCardProps {
  userEmail: string;
}

export function LogoutConfirmCard({ userEmail }: LogoutConfirmCardProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleConfirmLogout = async () => {
    setErrorMessage(null);
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setErrorMessage("Unable to complete sign out. Please try again.");
        setIsLoggingOut(false);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut().catch(() => undefined);
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("Network error while signing out. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-[#9BEBC7]/20 bg-[#101B16]/90 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
      <CardHeader className="space-y-4 p-0 pb-5">
        <BrandLogo />
        <div>
          <CardTitle className="text-2xl">Sign out of HackPrep?</CardTitle>
          <CardDescription className="mt-1">
            You are currently signed in as <span className="text-[#F4F5F2]">{userEmail}</span>.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-0">
        {errorMessage && (
          <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={handleConfirmLogout}
            disabled={isLoggingOut}
            className="flex-1 bg-gradient-to-r from-[#62E6AE] to-[#9BEBC7] text-[#050B09]"
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing Out...
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Confirm Logout
              </>
            )}
          </Button>

          <Button asChild variant="secondary" className="flex-1" disabled={isLoggingOut}>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
