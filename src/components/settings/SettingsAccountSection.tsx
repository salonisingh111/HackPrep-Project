"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, LogOut, Trash2 } from "lucide-react";
import { LogoutConfirmDialog } from "@/components/app-shell/LogoutConfirmDialog";
import { DeleteAccountDialog } from "@/components/profile/DeleteAccountDialog";
import { Button } from "@/components/ui/button";
import { AccountCredentialsForms } from "./AccountCredentialsForms";

interface SettingsAccountSectionProps {
  email: string;
  isEmailVerified: boolean;
  onEmailUpdated: (nextEmail: string) => void;
}

export function SettingsAccountSection({
  email,
  isEmailVerified,
  onEmailUpdated,
}: SettingsAccountSectionProps) {
  const router = useRouter();
  const [isBusy, setIsBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("");
  const [isLogoutOpen, setIsLogoutOpen] = React.useState(false);

  const handleDeleteAccount = async () => {
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await fetch("/api/profile/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirmText }),
      });
      const json = (await res.json()) as { data: unknown; error: string | null };
      if (!res.ok || json.error) {
        setErrorMsg(json.error ?? "Could not delete account.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setErrorMsg("Network error while deleting account.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="hp-fade-up space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-main pb-4">
        <div>
          <h2 className="text-lg font-bold text-text-main">Account & Security</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Manage registered email, credentials, sign out, and permanent account removal.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-text-main">
          {isEmailVerified ? <CheckCircle2 className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" /> : <Clock className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />}
          {isEmailVerified ? "Email Verified" : "Verification Pending"}
        </span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-main bg-bg-secondary px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Registered Email</p>
          <p className="text-sm font-medium text-text-main">{email}</p>
        </div>
        <span className="text-xs text-text-secondary">Used for sign-in and account recovery</span>
      </div>

      <AccountCredentialsForms
        isBusy={isBusy}
        onBusyChange={setIsBusy}
        onError={setErrorMsg}
        onSuccess={setSuccessMsg}
        onEmailUpdated={onEmailUpdated}
      />

      {errorMsg && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">{errorMsg}</p>}
      {successMsg && <p role="status" className="text-xs font-medium text-accent-primary">{successMsg}</p>}

      <div className="flex items-center justify-between gap-4 rounded-xl border border-border-main bg-bg-secondary px-4 py-3.5">
        <div>
          <p className="text-sm font-medium text-text-main">Session Sign Out</p>
          <p className="text-xs text-text-secondary">End your current browser session safely.</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => setIsLogoutOpen(true)}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </Button>
      </div>

      <section className="rounded-xl border border-danger-border bg-danger-bg p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-danger-text">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Danger Zone — Delete Account
            </h3>
            <p className="text-xs leading-relaxed text-danger-text/90">
              Permanently deletes your login credentials, profile details, settings, and hackathon records. This cannot be undone.
            </p>
          </div>
          <Button type="button" variant="ghost" disabled={isBusy} onClick={() => setIsDeleteOpen(true)} className="shrink-0 border border-danger-border bg-bg-card text-danger-text hover:bg-danger-border/30">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete Account
          </Button>
        </div>
      </section>

      <DeleteAccountDialog isOpen={isDeleteOpen} confirmText={deleteConfirmText} isBusy={isBusy} onOpenChange={setIsDeleteOpen} onConfirmTextChange={setDeleteConfirmText} onConfirmDelete={handleDeleteAccount} />
      <LogoutConfirmDialog isOpen={isLogoutOpen} userEmail={email} onOpenChange={setIsLogoutOpen} />
    </div>
  );
}
