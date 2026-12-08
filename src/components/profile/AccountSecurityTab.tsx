"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, LogOut, Trash2 } from "lucide-react";
import { LogoutConfirmDialog } from "@/components/app-shell/LogoutConfirmDialog";
import { PasswordField } from "@/components/landing/hero/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DeleteAccountDialog } from "./DeleteAccountDialog";

interface AccountSecurityTabProps {
  email: string;
  isEmailVerified: boolean;
  onEmailUpdated: (nextEmail: string) => void;
}

export function AccountSecurityTab({ email, isEmailVerified, onEmailUpdated }: AccountSecurityTabProps) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [newEmail, setNewEmail] = React.useState("");
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("");
  const [isLogoutOpen, setIsLogoutOpen] = React.useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsBusy(true);
    try {
      const res = await fetch("/api/profile/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "change_password", currentPassword, newPassword }),
      });
      const json = (await res.json()) as { data: { message?: string } | null; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Failed to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setSuccessMessage(json.data?.message ?? "Password updated.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleEmailUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsBusy(true);
    try {
      const res = await fetch("/api/profile/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_email", newEmail }),
      });
      const json = (await res.json()) as { data: { email?: string; message?: string } | null; error: string | null };
      if (!res.ok || json.error || !json.data?.email) {
        setErrorMessage(json.error ?? "Failed to update email.");
        return;
      }
      onEmailUpdated(json.data.email);
      setNewEmail("");
      setSuccessMessage(json.data.message ?? "Email updated.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    setErrorMessage(null);
    setIsBusy(true);
    try {
      const res = await fetch("/api/profile/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirmText }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMessage(json.error ?? "Could not delete account.");
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">Account & Security</h2>
          <p className="text-xs text-text-secondary">Password, registered email verification, logout, and account removal.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-accent-secondary">
          <CheckCircle2 className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          {isEmailVerified ? "Email Verified" : "Verification Pending"}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handlePasswordChange} className="space-y-3 rounded-xl border border-border-main bg-bg-secondary p-4">
          <h3 className="text-sm font-semibold text-text-main">Change Password</h3>
          <PasswordField id="sec-cur-pw" label="Current Password" autoComplete="current-password" placeholder="Enter current password" value={currentPassword} isDisabled={isBusy} onChange={setCurrentPassword} />
          <PasswordField id="sec-new-pw" label="New Password" autoComplete="new-password" placeholder="Minimum 6 characters" value={newPassword} isDisabled={isBusy} onChange={setNewPassword} />
          <Button type="submit" size="sm" disabled={isBusy}>{isBusy && <Loader2 className="h-4 w-4 animate-spin" />}Update Password</Button>
        </form>

        <form onSubmit={handleEmailUpdate} className="space-y-3 rounded-xl border border-border-main bg-bg-secondary p-4">
          <h3 className="text-sm font-semibold text-text-main">Update Email</h3>
          <p className="text-xs text-text-secondary">Current email: <span className="text-text-main">{email}</span></p>
          <div className="space-y-1.5"><Label htmlFor="sec-new-email">New Email Address</Label><Input id="sec-new-email" type="email" placeholder="new@example.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} disabled={isBusy} /></div>
          <Button type="submit" size="sm" variant="secondary" disabled={isBusy}>Update Email</Button>
        </form>
      </div>

      {errorMessage && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger-text">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-accent-primary/35 bg-accent-soft px-3 py-2 text-xs text-text-main">{successMessage}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-main pt-4">
        <Button type="button" variant="secondary" onClick={() => setIsLogoutOpen(true)}><LogOut className="h-4 w-4" /> Account Logout</Button>
        <Button type="button" variant="ghost" onClick={() => setIsDeleteOpen(true)} className="text-danger-text hover:bg-danger-bg">
          <Trash2 className="h-4 w-4" /> Delete Account
        </Button>
      </div>

      <DeleteAccountDialog isOpen={isDeleteOpen} confirmText={deleteConfirmText} isBusy={isBusy} onOpenChange={setIsDeleteOpen} onConfirmTextChange={setDeleteConfirmText} onConfirmDelete={handleDeleteAccount} />
      <LogoutConfirmDialog isOpen={isLogoutOpen} userEmail={email} onOpenChange={setIsLogoutOpen} />
    </div>
  );
}
