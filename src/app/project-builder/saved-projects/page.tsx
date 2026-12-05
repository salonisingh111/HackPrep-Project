import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  mapRowToSavedIdea,
  type DbSavedIdeaRow,
} from "@/lib/project-builder/saved-ideas-server";
import type { SavedIdeaRecord } from "@/lib/project-builder/idea-types";
import { Navbar } from "@/components/layout/Navbar";
import { SavedProjectsClient } from "@/components/project-builder/SavedProjectsClient";

export default async function SavedProjectsPage() {
  const supabase = await createSupabaseServerClient();
  let userEmail: string | null = null;
  let initialIdeas: SavedIdeaRecord[] = [];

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
        initialIdeas = (data as DbSavedIdeaRow[]).map(mapRowToSavedIdea);
      }
    }
  }

  return (
    <>
      <Navbar initialUserEmail={userEmail} />
      <main className="mx-auto w-[min(92vw,1340px)] flex-1 space-y-8 py-10">
        <div className="space-y-4">
          <Link
            href="/project-builder"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#62E6AE] transition-colors duration-150 hover:text-[#9BEBC7]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Project Builder
          </Link>
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-[#F4F5F2]">Saved Projects &amp; Ideas</h1>
            <p className="text-sm text-[#A5B0AA]">
              View, edit, delete, or continue working on your saved hackathon ideas.
            </p>
          </div>
        </div>

        <SavedProjectsClient
          isAuthenticated={Boolean(userEmail)}
          initialIdeas={initialIdeas}
        />
      </main>
    </>
  );
}
