"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";
import { LoginEmailForm } from "./LoginEmailForm";
import { RegisterFormFields } from "./RegisterFormFields";
import { SocialAuthButtons } from "./SocialAuthButtons";

interface LoginPanelProps {
  redirectTo?: string;
  isRedirectedFromProtected?: boolean;
  initialEmail?: string;
  isRegisteredNotice?: boolean;
}

export function LoginPanel({
  redirectTo = "/dashboard",
  isRedirectedFromProtected = false,
  initialEmail = "",
  isRegisteredNotice = false,
}: LoginPanelProps) {
  const safeTarget = sanitizeRedirectPath(redirectTo, "/dashboard");
  const encodedRedirect = encodeURIComponent(safeTarget);

  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [prefilledEmail, setPrefilledEmail] = React.useState(initialEmail);
  const [hasCreatedAccount, setHasCreatedAccount] = React.useState(isRegisteredNotice);

  const handleRegistered = (registeredEmail: string) => {
    setPrefilledEmail(registeredEmail);
    setHasCreatedAccount(true);
    setMode("login");
  };

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-[#9BEBC7]/18 bg-[#101B16]/88 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
      <div className="mb-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#62E6AE]/35 bg-[#0B1511] text-[#62E6AE]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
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
                "min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition-colors duration-150",
                mode === "login" ? "bg-[#101B16] text-[#62E6AE]" : "text-[#A5B0AA] hover:text-[#F4F5F2]"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => {
                setHasCreatedAccount(false);
                setMode("register");
              }}
              className={cn(
                "min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition-colors duration-150",
                mode === "register" ? "bg-[#101B16] text-[#62E6AE]" : "text-[#A5B0AA] hover:text-[#F4F5F2]"
              )}
            >
              Register
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#F4F5F2]">
            {mode === "login" ? "Welcome Back!" : "Create Account"}
          </h2>
          <p className="mt-1 text-sm text-[#A5B0AA]">
            {mode === "login"
              ? "Sign in to continue to your workspace."
              : "Register your HackPrep account, then sign in."}
          </p>
        </div>

        {hasCreatedAccount && mode === "login" && (
          <div role="status" className="flex items-start gap-2 rounded-lg border border-[#62E6AE]/35 bg-[#0B1511] px-3 py-2 text-xs text-[#9BEBC7]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#62E6AE]" aria-hidden="true" />
            <span>Account created! Now sign in with your email and password.</span>
          </div>
        )}

        {isRedirectedFromProtected && !hasCreatedAccount && (
          <div className="rounded-lg border border-[#62E6AE]/30 bg-[#0B1511] px-3 py-2 text-xs text-[#9BEBC7]">
            Sign in to continue to <span className="font-semibold text-[#F4F5F2]">{safeTarget}</span>
          </div>
        )}
      </div>

      {mode === "login" ? (
        <>
          <SocialAuthButtons redirectTo={safeTarget} />
          <LoginEmailForm redirectTo={safeTarget} initialEmail={prefilledEmail} />
          <p className="mt-5 text-center text-sm text-[#A5B0AA]">
            Don&apos;t have an account?{" "}
            <Link
              href={`/signup?redirectTo=${encodedRedirect}`}
              className="inline-flex min-h-[44px] items-center font-semibold text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7] hover:underline"
            >
              Sign up free
            </Link>
          </p>
        </>
      ) : (
        <RegisterFormFields onRegistered={handleRegistered} />
      )}
    </div>
  );
}
