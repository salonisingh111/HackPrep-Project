import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, ClipboardList, FileText, Flag } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";

const KANBAN_COLUMNS = ["To Do", "In Progress", "Completed"] as const;

export default async function ProjectWorkspacePage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/?redirectTo=%2Fproject-workspace");
  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle="Project Workspace" userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-[1320px] space-y-6">
        <header className="hp-fade-up flex flex-wrap items-center justify-between gap-4 border-b border-border-main pb-5">
          <div>
            <h1 className="text-2xl font-bold text-text-main">Project Workspace</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Structured Kanban execution, sprint milestones, project documentation, and submission prep.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </header>

        <section className="hp-fade-up hp-stagger-1 grid gap-4 lg:grid-cols-3">
          {KANBAN_COLUMNS.map((col) => (
            <div key={col} className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="mb-3 flex items-center justify-between border-b border-border-main pb-2.5">
                <h2 className="text-sm font-semibold text-text-main">{col}</h2>
                <span className="rounded-full bg-bg-secondary px-2 py-0.5 text-xs font-medium text-text-muted">0</span>
              </div>
              <div className="rounded-xl border border-dashed border-border-main bg-bg-secondary/60 p-6 text-center text-xs text-text-muted">
                No tasks in {col}
              </div>
            </div>
          ))}
        </section>

        <section className="hp-fade-up hp-stagger-2 grid gap-4 md:grid-cols-3">
          {[
            { title: "Project Milestones", detail: "No milestones scheduled yet.", icon: Flag },
            { title: "Documentation", detail: "Architecture notes and README outline.", icon: FileText },
            { title: "Submission Checklist", detail: "Demo video, repository link, and pitch.", icon: CheckCircle2 },
          ].map((panel) => {
            const Icon = panel.icon;
            return (
              <div key={panel.title} className="rounded-2xl border border-border-main bg-bg-secondary p-5">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-text-main">
                  <Icon className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  {panel.title}
                </div>
                <p className="text-xs text-text-secondary">{panel.detail}</p>
              </div>
            );
          })}
        </section>

        <div className="flex items-center gap-2 text-xs text-text-muted">
          <ClipboardList className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          Connect Supabase workspace tables to populate project-specific Kanban tasks.
        </div>
      </div>
    </AppShell>
  );
}
