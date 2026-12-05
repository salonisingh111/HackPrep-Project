import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  mapRowToSavedIdea,
  type DbSavedIdeaRow,
} from "@/lib/project-builder/saved-ideas-server";
import type { SavedIdeaRecord } from "@/lib/project-builder/idea-types";
import { Navbar } from "@/components/layout/Navbar";
import { IdeaGeneratorClient } from "@/components/project-builder/idea-generator/IdeaGeneratorClient";

export default async function IdeaGeneratorPage() {
  const supabase = await createSupabaseServerClient();

  let userEmail: string | null = null;
  let initialSavedIdeas: SavedIdeaRecord[] = [];

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;

    if (user) {
      const { data } = await supabase
        .from("saved_ideas")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (Array.isArray(data)) {
        initialSavedIdeas = (data as DbSavedIdeaRow[]).map(mapRowToSavedIdea);
      }
    }
  }

  return (
    <>
      <Navbar initialUserEmail={userEmail} />
      <main className="mx-auto w-[min(92vw,1340px)] flex-1 space-y-8 py-10">
        <div className="space-y-3 border-b border-[#9BEBC7]/12 pb-6">
          <Link
            href="/project-builder"
            className="inline-flex min-h-[36px] items-center gap-2 text-sm font-medium text-[#A5B0AA] transition-colors duration-150 hover:text-[#62E6AE]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Project Builder
          </Link>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
              AI Idea Generator
            </h1>
            <p className="text-base text-[#A5B0AA]">
              Discover project ideas tailored to your interests, skills and hackathon goals.
            </p>
          </div>
        </div>

        <IdeaGeneratorClient
          isAuthenticated={Boolean(userEmail)}
          initialSavedIdeas={initialSavedIdeas}
        />
      </main>
    </>
  );
}
