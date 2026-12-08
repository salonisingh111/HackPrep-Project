import Link from "next/link";
import { redirect } from "next/navigation";
import { Search, UserPlus, Users } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function TeamHubPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fteam-hub");
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle="Team Hub" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-6">
        <header className="hp-fade-up flex flex-col justify-between gap-4 rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-text-main">Team Hub</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Discover teammates with complementary skills and coordinate team invitations.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/profile">Edit Collaboration Preferences</Link>
          </Button>
        </header>

        <div className="hp-fade-up hp-stagger-1 grid gap-4 md:grid-cols-[1fr_240px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <Input aria-label="Search teammates or roles" placeholder="Search developers by role, skill, or domain..." className="pl-9" />
          </div>
          <select aria-label="Filter by role" className="h-11 rounded-lg border border-border-main bg-input-bg px-3 text-sm text-text-main">
            <option>All Team Roles</option>
            <option>Frontend Developer</option>
            <option>Backend Developer</option>
            <option>Full Stack Developer</option>
            <option>UI/UX Designer</option>
            <option>AI/ML Developer</option>
          </select>
        </div>

        <section className="hp-fade-up hp-stagger-2 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-8 text-center lg:col-span-2">
            <Users className="mx-auto mb-3 h-8 w-8 text-accent-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold text-text-main">No public teammate profiles indexed yet</h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
              Teammate profiles appear here once builders publish public profiles and collaboration preferences in Supabase.
            </p>
          </div>

          <aside className="rounded-2xl border border-border-main bg-bg-secondary p-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-text-main">
              <UserPlus className="h-4 w-4 text-accent-primary" aria-hidden="true" />
              Team Invitations
            </div>
            <p className="text-xs text-text-muted">No pending invitations for your account.</p>
          </aside>
        </section>
      </div>
    </AppShell>
  );
}
