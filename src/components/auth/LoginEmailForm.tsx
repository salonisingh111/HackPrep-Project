"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { isValidEmail, submitAuthRequest } from "@/lib/auth/client-actions";
import { sanitizeRedirectPath } from "@/lib/supabase/config";
import { PasswordField } from "@/components/landing/hero/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginEmailFormProps {
  redirectTo?: string;
  initialEmail?: string;
}

export function LoginEmailForm({
  redirectTo = "/dashboard",
  initialEmail = "",
}: LoginEmailFormProps) {
  const router = useRouter();
  const safeTarget = sanitizeRedirectPath(redirectTo, "/dashboard");
  const encodedRedirect = encodeURIComponent(safeTarget);

  const [email, setEmail] = React.useState(initialEmail);

  React.useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);
  const [password, setPassword] = React.useState("");
  const [isRemembered, setIsRemembered] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    const result = await submitAuthRequest(
      "/api/auth/login",
      { email: trimmedEmail, password, rememberMe: isRemembered },
      "Invalid email or password."
    );
    setIsLoading(false);

    if (result.error || !result.user) {
      setErrorMessage(result.error ?? "Invalid email or password.");
      return;
    }

    router.push(safeTarget);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="login-email-address">Email Address</Label>
        <Input
          id="login-email-address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      <PasswordField
        id="login-password-input"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        isDisabled={isLoading}
        onChange={setPassword}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="login-remember-me"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium text-[#A5B0AA] select-none hover:text-[#F4F5F2]"
        >
          <input
            id="login-remember-me"
            type="checkbox"
            checked={isRemembered}
            onChange={(e) => setIsRemembered(e.target.checked)}
            disabled={isLoading}
            className="h-4 w-4 rounded border-[#9BEBC7]/30 bg-[#050B09] accent-[#62E6AE]"
          />
          Remember me
        </label>

        <Link
          href={`/forgot-password?redirectTo=${encodedRedirect}`}
          className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7] hover:underline"
        >
          Forgot password?
        </Link>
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

      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-[#62E6AE] to-[#9BEBC7] text-[#050B09] shadow-[0_10px_30px_rgba(98,230,174,0.2)] transition-all duration-150 hover:brightness-105 active:scale-[0.99]"
      >
        {isLoading ? (<><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Signing In...</>) : (<>Sign In<ArrowRight className="h-4 w-4" aria-hidden="true" /></>)}
      </Button>
    </form>
  );
}
