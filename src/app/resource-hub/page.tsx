import { redirect } from "next/navigation";
import { BookOpen, Search, Trophy } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { Input } from "@/components/ui/input";

const RESOURCE_CATEGORIES = ["All Resources", "APIs", "Frameworks", "Datasets", "Hackathon Archive"] as const;

export default async function ResourceHubPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fresource-hub");
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle="Resource Hub" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-6">
        <section className="hp-fade-up rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)]">
          <h1 className="text-2xl font-bold text-text-main">Resource Hub</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Search verified APIs, frameworks, open datasets, and historical hackathon winners.
          </p>
          <div className="relative mt-4 max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input aria-label="Search resources" placeholder="Search APIs, SDKs, datasets, or winning projects..." className="pl-9" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {RESOURCE_CATEGORIES.map((cat, idx) => (
              <span
                key={cat}
                className={
                  idx === 0
                    ? "rounded-full border border-accent-primary/45 bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-primary"
                    : "rounded-full border border-border-main bg-bg-secondary px-3 py-1.5 text-xs text-text-secondary"
                }
              >
                {cat}
              </span>
            ))}
          </div>
        </section>

        <section className="hp-fade-up hp-stagger-1 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-6">
            <BookOpen className="mb-2.5 h-6 w-6 text-accent-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold text-text-main">Verified Developer Resources</h2>
            <p className="mt-1 text-xs text-text-secondary">
              No verified entries in `public_resources` yet. Seed verified resources in Supabase to populate this catalog.
            </p>
          </div>
          <div id="hackathon-archive" className="rounded-2xl border border-dashed border-border-main bg-bg-card p-6">
            <Trophy className="mb-2.5 h-6 w-6 text-accent-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold text-text-main">Hackathon Winners Archive</h2>
            <p className="mt-1 text-xs text-text-secondary">
              No verified winning projects in `hackathon_winners` yet. HackPrep never displays fabricated winners.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
