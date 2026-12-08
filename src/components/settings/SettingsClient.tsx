"use client";

import * as React from "react";
import { Database } from "lucide-react";
import type { SettingsCategory, UserSettingsData } from "@/lib/settings/types";
import { AppShell } from "@/components/app-shell/AppShell";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SettingsAccountSection } from "./SettingsAccountSection";
import { SettingsAiPreferencesSection } from "./SettingsAiPreferencesSection";
import { SettingsAppearanceSection } from "./SettingsAppearanceSection";
import { SettingsNav } from "./SettingsNav";
import { SettingsNotificationsSection } from "./SettingsNotificationsSection";
import { SettingsPrivacySection } from "./SettingsPrivacySection";

interface SettingsClientProps {
  userName: string;
  initialEmail: string;
  initialSettings: UserSettingsData;
}

export function SettingsClient({
  userName,
  initialEmail,
  initialSettings,
}: SettingsClientProps) {
  const [activeCategory, setActiveCategory] = React.useState<SettingsCategory>("appearance");
  const [email, setEmail] = React.useState(initialEmail);
  const [settings, setSettings] = React.useState<UserSettingsData>(initialSettings);
  const { setTheme, setDensity } = useTheme();

  React.useEffect(() => {
    if (initialSettings.missingTables.length > 0) return;
    if (!window.localStorage.getItem("hackprep-theme")) setTheme(initialSettings.theme);
    if (!window.localStorage.getItem("hackprep-density")) setDensity(initialSettings.density);
  }, [initialSettings.missingTables.length, initialSettings.theme, initialSettings.density, setTheme, setDensity]);

  return (
    <AppShell pageTitle="Settings" userName={userName} userEmail={email}>
      <div className="mx-auto max-w-[1120px] space-y-6">
        <header className="hp-fade-up border-b border-border-main pb-5">
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Workspace Settings</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Configure display preferences, alerts, profile visibility, account security, and AI defaults.
          </p>
        </header>

        {settings.missingTables.length > 0 && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-text"
          >
            <Database className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Database setup required for workspace-synced persistence</p>
              <p className="mt-0.5 leading-relaxed">
                Missing Supabase tables ({settings.missingTables.join(", ")}). Theme/density local preferences and Account &amp; Security work now; execute migrations{" "}
                <code className="font-mono">0001</code> through <code className="font-mono">0006</code> in order inside the Supabase SQL Editor to enable full persistence, notifications, and RLS.
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start">
          <SettingsNav
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
          />

          <div
            role="tabpanel"
            className="min-w-0 rounded-2xl border border-border-main bg-bg-card p-6 sm:p-8"
          >
            {activeCategory === "appearance" && <SettingsAppearanceSection />}

            {activeCategory === "notifications" && (
              <SettingsNotificationsSection
                initial={settings.notifications}
                onSaved={(notifications) =>
                  setSettings((prev) => ({ ...prev, notifications }))
                }
              />
            )}

            {activeCategory === "privacy" && (
              <SettingsPrivacySection
                initial={settings.privacy}
                onSaved={(privacy) => setSettings((prev) => ({ ...prev, privacy }))}
              />
            )}

            {activeCategory === "account" && (
              <SettingsAccountSection
                email={email}
                isEmailVerified={settings.isEmailVerified}
                onEmailUpdated={setEmail}
              />
            )}

            {activeCategory === "ai" && (
              <SettingsAiPreferencesSection
                initial={settings.aiPreferences}
                onSaved={(aiPreferences) =>
                  setSettings((prev) => ({ ...prev, aiPreferences }))
                }
              />
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
