"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HeroLoginForm } from "./HeroLoginForm";
import { HeroSignUpForm } from "./HeroSignUpForm";

interface HeroAuthCardProps {
  initialUserEmail?: string | null;
}

export function HeroAuthCard({ initialUserEmail = null }: HeroAuthCardProps) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"login" | "signup">("login");
  const [userEmail, setUserEmail] = React.useState<string | null>(initialUserEmail);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUserEmail(null);
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  if (userEmail) {
    return (
      <Card
        id="hero-login"
        className="mx-auto w-full max-w-md border-[#62E6AE]/35 bg-[#101B16]/95 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
      >
        <CardHeader className="p-0 pb-4">
          <div className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border border-[#62E6AE]/35 bg-[#0B1511] px-3 py-1 text-xs font-semibold text-[#62E6AE]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Signed In
          </div>
          <CardTitle>Welcome back to HackPrep</CardTitle>
          <CardDescription>Signed in as {userEmail}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          <p className="text-sm leading-relaxed text-[#A5B0AA]">
            Your credentials are verified and your session is active.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isSigningOut ? "Logging Out..." : "Log Out"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      id="hero-login"
      className="mx-auto w-full max-w-md border-[#9BEBC7]/20 bg-[#101B16]/92 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
    >
      <CardHeader className="space-y-3 p-0 pb-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#62E6AE]" aria-hidden="true" />
            Account Access
          </span>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="inline-flex rounded-lg border border-[#9BEBC7]/15 bg-[#050B09] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
              className={cn(
                "min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors duration-150",
                mode === "login"
                  ? "bg-[#101B16] text-[#62E6AE]"
                  : "text-[#A5B0AA] hover:text-[#F4F5F2]"
              )}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => setMode("signup")}
              className={cn(
                "min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors duration-150",
                mode === "signup"
                  ? "bg-[#101B16] text-[#62E6AE]"
                  : "text-[#A5B0AA] hover:text-[#F4F5F2]"
              )}
            >
              Sign Up
            </button>
          </div>
        </div>

        <div>
          <CardTitle>{mode === "login" ? "Log in to HackPrep" : "Create your HackPrep account"}</CardTitle>
          <CardDescription className="mt-1">
            {mode === "login"
              ? "Sign in with your saved HackPrep credentials."
              : "Register to save your credentials and start preparing."}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {mode === "login" ? (
          <HeroLoginForm onSuccessEmail={setUserEmail} />
        ) : (
          <HeroSignUpForm onSuccessEmail={setUserEmail} />
        )}
      </CardContent>
    </Card>
  );
}
