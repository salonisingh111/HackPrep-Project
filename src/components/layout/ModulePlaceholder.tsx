import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ModulePlaceholderProps {
  moduleName: string;
  routePath: string;
  summary: string;
}

export async function ModulePlaceholder({
  moduleName,
  routePath,
  summary,
}: ModulePlaceholderProps) {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    redirect(`/login?redirectTo=${encodeURIComponent(routePath)}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirectTo=${encodeURIComponent(routePath)}`);
  }

  const userEmail = user.email ?? "Authenticated User";

  return (
    <>
      <Navbar initialUserEmail={userEmail} />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-[#9BEBC7]/20 bg-[#050B09] px-3 py-1 text-xs font-semibold text-[#9BEBC7]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#62E6AE]" />
              Authenticated Module · {routePath}
            </div>
            <CardTitle className="text-2xl sm:text-3xl">{moduleName}</CardTitle>
            <CardDescription>{summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-xl border border-[#9BEBC7]/15 bg-[#050B09]/80 p-4 text-sm text-[#A5B0AA]">
              Signed in as <strong className="text-[#F4F5F2]">{userEmail}</strong>. This is the
              dedicated page for <strong className="text-[#F4F5F2]">{moduleName}</strong>. Full
              module features will be built here next.
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild variant="secondary">
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Home
                </Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </>
  );
}
