import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Layers } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ShellModulePageProps {
  title: string;
  routePath: string;
  summary: string;
}

export async function ShellModulePage({ title, routePath, summary }: ShellModulePageProps) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect(`/?redirectTo=${encodeURIComponent(routePath)}`);
  }

  const displayName = user.fullName.trim() || user.email.split("@")[0] || "Builder";

  return (
    <AppShell pageTitle={title} userName={displayName} userEmail={user.email}>
      <div className="mx-auto max-w-3xl py-6">
        <Card className="p-6 sm:p-8">
          <CardHeader className="p-0 pb-4">
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-accent-primary/25 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-primary">
              <Layers className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
              HackPrep Module · {routePath}
            </div>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription>{summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 p-0">
            <p className="rounded-xl border border-border-main bg-bg-secondary p-4 text-sm text-text-secondary">
              Signed in as <span className="font-medium text-text-main">{user.email}</span>. Full
              controls for <strong className="text-text-main">{title}</strong> connect through this
              authenticated module route.
            </p>
            <Button asChild variant="secondary">
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
