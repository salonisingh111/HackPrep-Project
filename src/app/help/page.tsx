import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";

export default async function HelpPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fhelp");
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle="Help & Support" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="hp-fade-up rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="mb-4 flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-accent-primary" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-text-main">Help & Support</h1>
          </div>
          <p className="text-sm leading-relaxed text-text-secondary">
            HackPrep organizes your hackathon lifecycle from idea generation in Project Builder, teammate matching in Team Hub, curated APIs and verified archives in Resource Hub, to task execution in Project Workspace.
          </p>
          <div className="mt-6">
            <Button asChild variant="secondary">
              <Link href="/dashboard"><ArrowLeft className="h-4 w-4" /> Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
