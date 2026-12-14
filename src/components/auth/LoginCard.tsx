"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabasePublicConfig, sanitizeRedirectPath } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface LoginCardProps {
  redirectTo?: string;
  onSuccess?: () => void;
  title?: string;
  description?: string;
  className?: string;
}

export function LoginCard({
  redirectTo = "/dashboard",
  onSuccess,
  title = "Sign in to HackPrep",
  description = "Access your dashboard, blueprints, teams, and workspace.",
  className,
}: LoginCardProps) {
  const router = useRouter();
  const { isConfigured, isGoogleOAuthEnabled } = getSupabasePublicConfig();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const safeTarget = sanitizeRedirectPath(redirectTo, "/dashboard");
  const encodedRedirect = encodeURIComponent(safeTarget);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(
        "Supabase authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment."
      );
      return;
    }

    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    onSuccess?.();
    router.push(safeTarget);
    router.refresh();
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Supabase authentication is not configured yet.");
      return;
    }

    setIsLoading(true);
    const callbackUrl = `${window.location.origin}/auth/callback?redirectTo=${encodedRedirect}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl },
    });

    if (error) {
      setIsLoading(false);
      setErrorMessage(error.message);
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="login-password">Password</Label>
              <Link
                href={`/forgot-password?redirectTo=${encodedRedirect}`}
                className="inline-flex min-h-[36px] items-center text-xs font-medium text-accent-primary hover:text-accent-hover hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="login-password"
                type={isPasswordVisible ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="pr-12"
                required
              />
              <button
                type="button"
                aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                onClick={() => setIsPasswordVisible((prev) => !prev)}
                className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-text-secondary transition-colors duration-150 hover:text-text-main"
              >
                {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {!isConfigured && (
            <p className="rounded-lg border border-border-main bg-bg-secondary px-3 py-2 text-xs text-text-secondary">
              Supabase credentials are not configured in this environment yet.
            </p>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-bg px-3 py-2.5 text-xs text-danger-text"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? "Logging In..." : "Log In"}
          </Button>

          {isConfigured && isGoogleOAuthEnabled && (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
            >
              Continue with Google
            </Button>
          )}
        </form>

        <p className="mt-5 text-center text-sm text-text-secondary">
          New to HackPrep?{" "}
          <Link
            href={`/signup?redirectTo=${encodedRedirect}`}
            className="font-semibold text-accent-primary hover:text-accent-hover hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
