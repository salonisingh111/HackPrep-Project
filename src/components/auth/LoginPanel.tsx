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
    <div className="w-full max-w-[440px] rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="mb-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent-primary/35 bg-bg-secondary text-accent-primary">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="inline-flex rounded-lg border border-border-main bg-bg-secondary p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
              className={cn(
                "min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition-colors duration-150",
                mode === "login"
                  ? "bg-bg-card text-accent-primary shadow-xs"
                  : "text-text-secondary hover:text-text-main"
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
                mode === "register"
                  ? "bg-bg-card text-accent-primary shadow-xs"
                  : "text-text-secondary hover:text-text-main"
              )}
            >
              Register
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-text-main">
            {mode === "login" ? "Welcome Back!" : "Create Account"}
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {mode === "login"
              ? "Sign in to continue to your workspace."
              : "Register your HackPrep account, then sign in."}
          </p>
        </div>

        {hasCreatedAccount && mode === "login" && (
          <div role="status" className="flex items-start gap-2 rounded-lg border border-accent-primary/35 bg-accent-soft px-3 py-2 text-xs text-text-main">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" aria-hidden="true" />
            <span>Account created! Now sign in with your email and password.</span>
          </div>
        )}

        {isRedirectedFromProtected && !hasCreatedAccount && (
          <div className="rounded-lg border border-accent-primary/30 bg-accent-soft px-3 py-2 text-xs text-text-main">
            Sign in to continue to <span className="font-semibold">{safeTarget}</span>
          </div>
        )}
      </div>

      {mode === "login" ? (
        <>
          <SocialAuthButtons redirectTo={safeTarget} />
          <LoginEmailForm redirectTo={safeTarget} initialEmail={prefilledEmail} />
          <p className="mt-5 text-center text-sm text-text-secondary">
            Don&apos;t have an account?{" "}
            <Link
              href={`/signup?redirectTo=${encodedRedirect}`}
              className="inline-flex min-h-[44px] items-center font-semibold text-accent-primary transition-colors duration-150 hover:text-accent-secondary hover:underline"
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
