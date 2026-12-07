"use client";

import * as React from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { isValidEmail, submitAuthRequest } from "@/lib/auth/client-actions";
import { PasswordField } from "@/components/landing/hero/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RegisterFormFieldsProps {
  onRegistered: (email: string) => void;
}

export function RegisterFormFields({ onRegistered }: RegisterFormFieldsProps) {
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
      setErrorMessage("Please enter your full name.");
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
      "Unable to create your account."
    );
    setIsLoading(false);

    if (result.error || !result.user) {
      setErrorMessage(result.error ?? "Unable to create your account.");
      return;
    }

    setFullName("");
    setPassword("");
    setConfirmPassword("");
    onRegistered(result.user.email);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="register-full-name">Full Name</Label>
        <Input
          id="register-full-name"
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
        <Label htmlFor="register-email-address">Email Address</Label>
        <Input
          id="register-email-address"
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
        id="register-password"
        label="Password"
        autoComplete="new-password"
        placeholder="At least 6 characters"
        value={password}
        isDisabled={isLoading}
        onChange={setPassword}
      />

      <PasswordField
        id="register-confirm-password"
        label="Confirm Password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        value={confirmPassword}
        isDisabled={isLoading}
        onChange={setConfirmPassword}
      />

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200"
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
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Creating Account...
          </>
        ) : (
          <>
            Create Account
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </Button>
    </form>
  );
}
