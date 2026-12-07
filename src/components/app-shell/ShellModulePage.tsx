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
        <Card className="border-[#9BEBC7]/18 bg-[#101B16]/90 p-6 sm:p-8">
          <CardHeader className="p-0 pb-4">
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-[#9BEBC7]/20 bg-[#0B1511] px-3 py-1 text-xs font-semibold text-[#9BEBC7]">
              <Layers className="h-3.5 w-3.5 text-[#62E6AE]" aria-hidden="true" />
              HackPrep Module · {routePath}
            </div>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription>{summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 p-0">
            <p className="rounded-xl border border-[#9BEBC7]/12 bg-[#050B09]/80 p-4 text-sm text-[#A5B0AA]">
              Signed in as <span className="font-medium text-[#F4F5F2]">{user.email}</span>. Full
              controls for <strong className="text-[#F4F5F2]">{title}</strong> connect through this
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
