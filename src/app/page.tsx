import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { WhatIsHackPrep } from "@/components/landing/WhatIsHackPrep";
import { ModulesSection } from "@/components/landing/ModulesSection";
import { WorkflowSection } from "@/components/landing/WorkflowSection";
import {
  WinnersPreviewSection,
  type VerifiedWinnerRecord,
} from "@/components/landing/WinnersPreviewSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

async function loadVerifiedWinners(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
): Promise<VerifiedWinnerRecord[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("hackathon_winners")
      .select(
        "id, hackathon_name, organizer, year, project_name, problem_domain, problem_statement, description, tech_stack, repo_or_demo_url"
      )
      .eq("is_verified", true)
      .order("year", { ascending: false })
      .limit(3);

    if (error || !Array.isArray(data)) {
      return [];
    }

    return data as VerifiedWinnerRecord[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const sessionUser = await getSessionUser();
  const supabase = await createSupabaseServerClient();
  let userEmail: string | null = sessionUser?.email ?? null;

  if (!userEmail && supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  }

  const verifiedWinners = await loadVerifiedWinners(supabase);

  return (
    <>
      <main className="flex-1">
        <HeroSection initialUserEmail={userEmail} />
        <WhatIsHackPrep />
        <ModulesSection />
        <WorkflowSection />
        <WinnersPreviewSection
          winners={verifiedWinners}
          isSupabaseConfigured={Boolean(supabase)}
        />
        <FinalCtaSection />
      </main>
      <Footer />
    </>
  );
}
