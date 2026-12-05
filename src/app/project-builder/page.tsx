import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
        .from("projects")
        .select("id, title, idea_summary, updated_at")
        .eq("owner_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(5);

      if (Array.isArray(data)) {
        savedProjects = data as SavedProjectRow[];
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
      <Footer />
    </>
  );
}
