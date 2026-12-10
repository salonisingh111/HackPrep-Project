import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, ScanSearch, ShieldAlert } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  loadSavedDiscoveryIdeaById,
  loadSavedDiscoveryIdeas,
} from "@/lib/idea-discovery/server";
import { AppShell } from "@/components/app-shell/AppShell";
import { ValidatorSelectedIdeaCard } from "@/components/project-builder/idea-discovery/ValidatorSelectedIdeaCard";
import { Button } from "@/components/ui/button";

interface ValidatorPageProps {
  searchParams: Promise<{ ideaId?: string }>;
}

export default async function ProjectValidatorPage({ searchParams }: ValidatorPageProps) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Fvalidator");

  const params = await searchParams;
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const [selectedRecord, saved] = await Promise.all([
    params.ideaId ? loadSavedDiscoveryIdeaById(user.id, params.ideaId) : Promise.resolve(null),
    loadSavedDiscoveryIdeas(user.id),
  ]);

  return (
    <AppShell pageTitle="Project Validator" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-main pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">
              Project Builder · Sub-Module 02
            </p>
            <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Validator</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Review selected or saved project concepts against MVP boundaries, technical risks, and target users.
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/project-builder/idea-generator">
              Back to Idea Discovery <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </header>

        <ValidatorSelectedIdeaCard initialIdea={selectedRecord?.idea ?? null} />

        {saved.records.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {saved.records.map((rec) => (
              <article key={rec.id} className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-text-main">{rec.idea.title}</h2>
                    <p className="text-xs text-text-secondary">{rec.idea.concept}</p>
                  </div>
                  <span className="rounded-full border border-border-main bg-bg-secondary px-3 py-1 text-xs font-medium text-accent-primary">
                    {rec.idea.difficulty}
                  </span>
                </div>

                <div className="space-y-2 rounded-xl border border-border-main bg-bg-secondary p-4 text-xs">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent-primary" /> MVP Validation Scope
                  </p>
                  <p className="text-text-secondary">{rec.idea.solution}</p>
                </div>

                {rec.idea.technicalChallenges.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-text-main">
                      <ShieldAlert className="h-3.5 w-3.5 text-accent-secondary" /> Key Technical Risks
                    </p>
                    <ul className="list-disc space-y-1 pl-5 text-text-secondary">
                      {rec.idea.technicalChallenges.slice(0, 3).map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          !selectedRecord && (
            <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
              <ScanSearch className="mx-auto mb-3 h-8 w-8 text-accent-primary" aria-hidden="true" />
              <h2 className="text-base font-semibold text-text-main">No saved project ideas to validate yet</h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
                Save or send an idea from Idea Discovery first to inspect its MVP scope and technical challenges here.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href="/project-builder/idea-generator">Go to Idea Discovery</Link>
              </Button>
            </div>
          )
        )}
      </div>
    </AppShell>
  );
}
