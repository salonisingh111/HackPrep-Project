"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordField } from "./PasswordField";

interface HeroLoginFormProps {
  onSuccessEmail: (email: string) => void;
}

interface AuthApiResponse {
  data: { user: { id: string; email: string; fullName: string } } | null;
  error: string | null;
}

export function HeroLoginForm({ onSuccessEmail }: HeroLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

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

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const json = (await response.json()) as AuthApiResponse;
      if (!response.ok || json.error || !json.data) {
        setErrorMessage(json.error ?? "Unable to log in right now.");
        return;
      }

      onSuccessEmail(json.data.user.email);
      router.refresh();
    } catch {
      setErrorMessage("Network error while logging in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="hero-login-email">Email</Label>
        <Input
          id="hero-login-email"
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
        id="hero-login-password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        isDisabled={isLoading}
        onChange={setPassword}
      />

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {isLoading ? "Logging In..." : "Log In"}
      </Button>
    </form>
  );
}
