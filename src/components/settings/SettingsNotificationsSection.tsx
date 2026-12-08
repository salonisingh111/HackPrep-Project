"use client";

import * as React from "react";
import { Loader2, MailWarning } from "lucide-react";
import type { NotificationSettings } from "@/lib/settings/types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { NOTIFICATION_GROUPS } from "./settings-options";

interface SettingsNotificationsSectionProps {
  initial: NotificationSettings;
  onSaved: (next: NotificationSettings) => void;
}

export function SettingsNotificationsSection({
  initial,
  onSaved,
}: SettingsNotificationsSectionProps) {
  const [prefs, setPrefs] = React.useState<NotificationSettings>(initial);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const updateField = (key: keyof NotificationSettings, value: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "notifications", notifications: prefs }),
      });
      const json = (await res.json()) as { data: { saved?: boolean } | null; error: string | null };
      if (!res.ok || json.error) {
        setErrorMsg(json.error ?? "Could not save notification preferences.");
        return;
      }
      onSaved(prefs);
      setSuccessMsg("Notification preferences saved.");
    } catch {
      setErrorMsg("Network error while saving notification preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="hp-fade-up space-y-6">
      <header className="border-b border-border-main pb-4">
        <h2 className="text-lg font-bold text-text-main">Notification Preferences</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Control which workspace alerts appear in your Dashboard notifications feed.
        </p>
      </header>

      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Delivery Preferences</h3>
        <div className="divide-y divide-border-main rounded-xl border border-border-main bg-bg-secondary px-4">
          <div className="flex items-center justify-between gap-4 py-[var(--row-py,1rem)]">
            <div>
              <label htmlFor="notif-in-app" className="text-sm font-medium text-text-main">In-app notifications</label>
              <p className="text-xs text-text-secondary">Show matching notifications inside Dashboard and header alerts.</p>
            </div>
            <Switch id="notif-in-app" checked={prefs.inApp} disabled={isSaving} ariaLabel="Toggle in-app notifications" onCheckedChange={(v) => updateField("inApp", v)} />
          </div>
          <div className="flex items-start gap-3 py-[var(--row-py,1rem)]">
            <MailWarning className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-text-main">Email notifications (Backend Required)</p>
              <p className="text-xs text-text-secondary">Outbound email delivery is not connected on the backend yet. Only in-app alerts are active.</p>
            </div>
          </div>
        </div>
      </section>

      {NOTIFICATION_GROUPS.map((group) => (
        <section key={group.heading} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">{group.heading}</h3>
          <div className="divide-y divide-border-main border-y border-border-main">
            {group.items.map((item) => {
              const id = `notif-${item.key}`;
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-[var(--row-py,1rem)]">
                  <div>
                    <label htmlFor={id} className="text-sm font-medium text-text-main">{item.label}</label>
                    <p className="text-xs text-text-secondary">{item.description}</p>
                  </div>
                  <Switch id={id} checked={prefs[item.key]} disabled={isSaving || !prefs.inApp} ariaLabel={item.label} onCheckedChange={(v) => updateField(item.key, v)} />
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {errorMsg && <p role="alert" className="rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">{errorMsg}</p>}
      {successMsg && <p role="status" className="text-xs font-medium text-accent-primary">{successMsg}</p>}

      <div className="flex justify-end border-t border-border-main pt-4">
        <Button type="button" onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Save Notification Preferences
        </Button>
      </div>
    </div>
  );
}
