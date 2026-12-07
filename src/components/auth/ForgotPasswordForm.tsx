"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ForgotPasswordFormProps {
  redirectTo?: string;
}

interface RecoveryResponse {
  data: { message: string } | null;
  error: string | null;
}

export function ForgotPasswordForm({ redirectTo = "/dashboard" }: ForgotPasswordFormProps) {
  const safeTarget = sanitizeRedirectPath(redirectTo, "/dashboard");
  const encodedRedirect = encodeURIComponent(safeTarget);

  const [email, setEmail] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const json = (await response.json()) as RecoveryResponse;
      if (!response.ok || json.error || !json.data) {
        setErrorMessage(json.error ?? "Unable to send password recovery email.");
        return;
      }

      setSuccessMessage(json.data.message);
    } catch {
      setErrorMessage("Network error while requesting password recovery.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full border-[#9BEBC7]/18 bg-[#101B16]/90 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
      <CardHeader className="p-0 pb-5">
        <CardTitle className="text-2xl">Reset your password</CardTitle>
        <CardDescription>
          Enter the email address associated with your HackPrep account.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="recovery-email">Email Address</Label>
            <Input
              id="recovery-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-[#62E6AE]/35 bg-[#0B1511] px-3 py-2.5 text-xs text-[#9BEBC7]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#62E6AE]" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-[#62E6AE] to-[#9BEBC7] text-[#050B09]"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isLoading ? "Sending Reset Link..." : "Send Reset Link"}
          </Button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href={`/?redirectTo=${encodedRedirect}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#62E6AE] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
