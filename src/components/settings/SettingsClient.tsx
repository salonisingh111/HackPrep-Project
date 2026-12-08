"use client";

import * as React from "react";
import Link from "next/link";
import { LogOut, Shield } from "lucide-react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { SettingsThemeSection } from "./SettingsThemeSection";
import { cn } from "@/lib/utils";

interface SettingsClientProps {
  userName: string;
  userEmail: string;
}

type SettingsTab = "appearance" | "account" | "security";

export function SettingsClient({ userName, userEmail }: SettingsClientProps) {
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("appearance");

  return (
    <AppShell pageTitle="Settings" userName={userName} userEmail={userEmail}>
      <div className="mx-auto max-w-[1040px] space-y-6">
        <header className="hp-fade-up">
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Settings</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Manage workspace appearance, account preferences, and security controls.
          </p>
        </header>

        <div className="flex flex-wrap gap-2 border-b border-border-main pb-3" role="tablist">
          {(["appearance", "account", "security"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "min-h-[44px] rounded-xl px-4 text-sm font-medium capitalize transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
                activeTab === tab
                  ? "border border-accent-primary/45 bg-accent-soft text-accent-primary"
                  : "text-text-secondary hover:bg-bg-elevated hover:text-text-main"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "appearance" && <SettingsThemeSection />}

        {activeTab === "account" && (
          <section className="hp-fade-up space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
            <h2 className="text-lg font-bold text-text-main">Account Preferences</h2>
            <p className="text-sm text-text-secondary">
              Signed in as <span className="font-semibold text-text-main">{userEmail}</span>. Edit personal details, technical skills, and collaboration preferences in My Profile.
            </p>
            <Button asChild variant="secondary"><Link href="/profile">Open My Profile</Link></Button>
          </section>
        )}

        {activeTab === "security" && (
          <section className="hp-fade-up space-y-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-accent-primary" aria-hidden="true" />
              <h2 className="text-lg font-bold text-text-main">Security Controls</h2>
            </div>
            <p className="text-sm text-text-secondary">Update password, change registered email, or manage your active session.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="secondary"><Link href="/profile">Manage Password & Email</Link></Button>
              <Button asChild variant="ghost"><Link href="/logout"><LogOut className="h-4 w-4" /> Sign Out</Link></Button>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
