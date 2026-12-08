"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { PasswordField } from "@/components/landing/hero/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AccountCredentialsFormsProps {
  isBusy: boolean;
  onBusyChange: (busy: boolean) => void;
  onError: (msg: string | null) => void;
  onSuccess: (msg: string | null) => void;
  onEmailUpdated: (nextEmail: string) => void;
}

export function AccountCredentialsForms({
  isBusy,
  onBusyChange,
  onError,
  onSuccess,
  onEmailUpdated,
}: AccountCredentialsFormsProps) {
  const [newEmail, setNewEmail] = React.useState("");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");

  const submitPatch = async (payload: Record<string, string>, fallbackErr: string) => {
    onError(null);
    onSuccess(null);
    onBusyChange(true);
    try {
      const res = await fetch("/api/profile/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        data: { email?: string; message?: string } | null;
        error: string | null;
      };
      if (!res.ok || json.error) {
        onError(json.error ?? fallbackErr);
        return null;
      }
      return json.data;
    } catch {
      onError("Network error while updating account credentials.");
      return null;
    } finally {
      onBusyChange(false);
    }
  };

  const handleEmailUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await submitPatch({ action: "update_email", newEmail }, "Failed to update email.");
    if (!data?.email) return;
    onEmailUpdated(data.email);
    setNewEmail("");
    onSuccess(data.message ?? "Email updated.");
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      onError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      onError("New password and confirmation do not match.");
      return;
    }
    const data = await submitPatch(
      { action: "change_password", currentPassword, newPassword },
      "Failed to update password."
    );
    if (!data) return;
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    onSuccess(data.message ?? "Password updated successfully.");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleEmailUpdate} className="space-y-2 border-b border-border-main pb-6">
        <Label htmlFor="acct-new-email">Change Email Address</Label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input id="acct-new-email" type="email" placeholder="new-email@example.com" value={newEmail} disabled={isBusy} onChange={(e) => setNewEmail(e.target.value)} />
          <Button type="submit" variant="secondary" disabled={isBusy || !newEmail.trim()} className="shrink-0">
            {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Update Email
          </Button>
        </div>
        <p className="text-xs text-text-muted">Updating your email checks uniqueness in HackPrep and resets verification status until re-verified.</p>
      </form>

      <form onSubmit={handlePasswordChange} className="space-y-4 border-b border-border-main pb-6">
        <h3 className="text-sm font-semibold text-text-main">Change Password</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <PasswordField id="acct-cur-pw" label="Current Password" autoComplete="current-password" placeholder="Enter current password" value={currentPassword} isDisabled={isBusy} onChange={setCurrentPassword} />
          </div>
          <PasswordField id="acct-new-pw" label="New Password" autoComplete="new-password" placeholder="Minimum 6 characters" value={newPassword} isDisabled={isBusy} onChange={setNewPassword} />
          <PasswordField id="acct-confirm-pw" label="Confirm New Password" autoComplete="new-password" placeholder="Re-enter new password" value={confirmPassword} isDisabled={isBusy} onChange={setConfirmPassword} />
        </div>
        <Button type="submit" disabled={isBusy || !currentPassword || !newPassword}>
          {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Update Password
        </Button>
      </form>
    </div>
  );
}
