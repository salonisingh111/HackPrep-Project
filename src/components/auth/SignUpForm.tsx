"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { isValidEmail, submitAuthRequest } from "@/lib/auth/client-actions";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { PasswordField } from "@/components/landing/hero/PasswordField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SignUpFormProps {
  redirectTo?: string;
}

export function SignUpForm({ redirectTo = "/dashboard" }: SignUpFormProps) {
  const router = useRouter();
  const safeTarget = sanitizeRedirectPath(redirectTo, "/dashboard");
  const encodedRedirect = encodeURIComponent(safeTarget);

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    const result = await submitAuthRequest(
      "/api/auth/signup",
      { fullName: fullName.trim(), email: trimmedEmail, password },
      "Unable to create account right now."
    );
    setIsLoading(false);

    if (result.error || !result.user) {
      setErrorMessage(result.error ?? "Unable to create account right now.");
      return;
    }

    router.push(
      `/?registered=1&email=${encodeURIComponent(result.user.email)}&redirectTo=${encodedRedirect}`
    );
    router.refresh();
  };

  return (
    <Card className="w-full border-[#9BEBC7]/18 bg-[#101B16]/90 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
      <CardHeader className="p-0 pb-5">
        <CardTitle className="text-2xl">Create your HackPrep account</CardTitle>
        <CardDescription>Start planning projects, building teams, and preparing submissions.</CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="signup-name">Full Name</Label>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email">Email Address</Label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <PasswordField id="signup-password" label="Password" autoComplete="new-password" placeholder="At least 6 characters" value={password} isDisabled={isLoading} onChange={setPassword} />
          <PasswordField id="signup-confirm" label="Confirm Password" autoComplete="new-password" placeholder="Re-enter your password" value={confirmPassword} isDisabled={isLoading} onChange={setConfirmPassword} />

          {errorMessage && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <Button type="submit" disabled={isLoading} className="w-full bg-gradient-to-r from-[#62E6AE] to-[#9BEBC7] text-[#050B09]">
            {isLoading ? (<><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Creating Account...</>) : (<>Create Account<ArrowRight className="h-4 w-4" aria-hidden="true" /></>)}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[#A5B0AA]">
          Already have an account?{" "}
          <Link href={`/?redirectTo=${encodedRedirect}`} className="inline-flex min-h-[44px] items-center font-semibold text-[#62E6AE] hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
