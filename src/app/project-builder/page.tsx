import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Compass, Layers, Lightbulb, ScanSearch, ShieldCheck } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";

export default async function ProjectBuilderPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-builder");
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle="Project Builder" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-8">
        <header className="hp-fade-up space-y-2 border-b border-border-main pb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-secondary">
            Creative Project Planning
          </p>
          <h1 className="text-2xl font-bold text-text-main sm:text-3xl">Project Builder</h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            Generate ideas tailored to your profile skills, evaluate existing concepts, and design technical blueprints.
          </p>
        </header>

        <section className="hp-fade-up hp-stagger-1 grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-accent-primary/30 bg-bg-card p-6 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-accent-primary/60">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-primary">
                <Lightbulb className="h-4 w-4" aria-hidden="true" /> Ideation Workspace
              </span>
              <h2 className="text-xl font-bold text-text-main">AI Idea Generator</h2>
              <p className="text-sm text-text-secondary">
                Use your saved technical skills and interest domains to generate practical, scope-aware hackathon concepts.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-border-main pt-4">
              <span className="text-xs text-text-muted">Uses saved AI &amp; Profile defaults</span>
              <Button asChild size="sm">
                <Link href="/project-builder/idea-generator">
                  Launch Generator <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-border-main bg-bg-card p-6 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-accent-primary/45">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-secondary">
                <ScanSearch className="h-4 w-4" aria-hidden="true" /> Concept Evaluation
              </span>
              <h2 className="text-xl font-bold text-text-main">Idea Analyzer</h2>
              <p className="text-sm text-text-secondary">
                Evaluate problem clarity, technical risks, and realistic MVP boundaries before writing code.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-border-main pt-4">
              <span className="text-xs text-text-muted">Strengths · Risks · Scope</span>
              <Button asChild size="sm" variant="secondary">
                <Link href="/project-workspace">Open Workspace</Link>
              </Button>
            </div>
          </article>
        </section>

        <section className="hp-fade-up hp-stagger-2 grid gap-4 md:grid-cols-3">
          {[
            { title: "Technical Blueprint", detail: "Stack, architecture, and API design.", icon: Layers },
            { title: "Feasibility & MVP", detail: "24h–72h delivery scope alignment.", icon: Compass },
            { title: "Skill Gap Check", detail: "Compare requirements against team roles.", icon: ShieldCheck },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <div key={tool.title} className="rounded-2xl border border-border-main bg-bg-secondary p-5">
                <Icon className="mb-3 h-5 w-5 text-accent-primary" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-text-main">{tool.title}</h3>
                <p className="mt-1 text-xs text-text-secondary">{tool.detail}</p>
              </div>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
