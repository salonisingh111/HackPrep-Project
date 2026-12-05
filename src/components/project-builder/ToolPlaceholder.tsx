import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IdeaHandoffBanner } from "./IdeaHandoffBanner";

interface ToolPlaceholderProps {
  toolName: string;
  routePath: string;
  summary: string;
}

export async function ToolPlaceholder({
  toolName,
  routePath,
  summary,
}: ToolPlaceholderProps) {
  const supabase = await createSupabaseServerClient();
  let userEmail: string | null = null;

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  }

  return (
    <>
      <Navbar initialUserEmail={userEmail} />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-[#9BEBC7]/20 bg-[#050B09] px-3 py-1 text-xs font-semibold text-[#9BEBC7]">
              <Layers className="h-3.5 w-3.5 text-[#62E6AE]" aria-hidden="true" />
              Project Builder Tool · {routePath}
            </div>
            <CardTitle className="text-2xl sm:text-3xl">{toolName}</CardTitle>
            <CardDescription>{summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <IdeaHandoffBanner />
            <div className="rounded-xl border border-[#9BEBC7]/15 bg-[#050B09]/80 p-4 text-sm text-[#A5B0AA]">
              Dedicated route for <strong className="text-[#F4F5F2]">{toolName}</strong>. Server-side
              Gemini integration and interactive workspace state will be built directly on this route.
            </div>
            <Button asChild variant="secondary">
              <Link href="/project-builder">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Project Builder
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
