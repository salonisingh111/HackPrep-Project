import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { ProjectBuilderHeader } from "@/components/project-builder/ProjectBuilderHeader";
import { IdeationSection } from "@/components/project-builder/IdeationSection";
import { PlanningSection } from "@/components/project-builder/PlanningSection";
import {
  SavedWorkSection,
  type SavedProjectRow,
} from "@/components/project-builder/SavedWorkSection";

export default async function ProjectBuilderPage() {
  const supabase = await createSupabaseServerClient();
  let userEmail: string | null = null;
  let savedProjects: SavedProjectRow[] = [];

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;

    if (user) {
      const { data } = await supabase
        .from("saved_ideas")
        .select("id, title, tagline, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(5);

      if (Array.isArray(data)) {
        savedProjects = data.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          idea_summary: String(row.tagline ?? ""),
          updated_at: String(row.updated_at),
        }));
      }
    }
  }

  return (
    <>
      <Navbar initialUserEmail={userEmail} />
      <main className="mx-auto w-[min(92vw,1340px)] flex-1 space-y-12 py-10">
        <ProjectBuilderHeader />
        <IdeationSection />
        <PlanningSection />
        <SavedWorkSection projects={savedProjects} />
      </main>
    </>
  );
}
