import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Layers, Server } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { loadSavedIdeasForUser } from "@/lib/project-builder/saved-ideas-server";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";

export default async function TechnicalBlueprintPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder%2Ftechnical-blueprint");

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";
  const savedIdeas = await loadSavedIdeasForUser(user.id);

  return (
    <AppShell pageTitle="Technical Blueprint" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-main pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">
              Project Builder · Sub-Module 03
            </p>
            <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Technical Blueprint</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Architecture breakdown, recommended stack, core features, and required skills for your saved projects.
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/project-workspace">
              Open Project Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </header>

        {savedIdeas.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {savedIdeas.map((idea) => (
              <article key={idea.id} className="space-y-4 rounded-2xl border border-border-main bg-bg-card p-6">
                <div>
                  <h2 className="text-lg font-bold text-text-main">{idea.title}</h2>
                  <p className="text-xs text-text-secondary">{idea.estimatedScope || idea.difficulty}</p>
                </div>

                {idea.techStack.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-text-main inline-flex items-center gap-1.5">
                      <Server className="h-3.5 w-3.5 text-accent-primary" /> Recommended Tech Stack
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {idea.techStack.map((tech) => (
                        <span key={tech} className="rounded-full border border-border-main bg-bg-secondary px-2.5 py-0.5 text-xs text-text-secondary">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {idea.features.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-border-main bg-bg-secondary p-4 text-xs">
                    <p className="font-semibold text-text-main">Core System Modules</p>
                    <ul className="list-disc pl-5 text-text-secondary space-y-1">
                      {idea.features.slice(0, 5).map((feat) => <li key={feat}>{feat}</li>)}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border-main bg-bg-card p-10 text-center">
            <Layers className="mx-auto mb-3 h-8 w-8 text-accent-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold text-text-main">No saved technical blueprints yet</h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
              Generate and save a project idea in Idea Discovery to review its recommended stack and architecture blueprint here.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/project-builder/idea-generator">Go to Idea Discovery</Link>
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}

