import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { WhatIsHackPrep } from "@/components/landing/WhatIsHackPrep";
import { WorkflowSection } from "@/components/landing/WorkflowSection";
import { ModulesSection } from "@/components/landing/ModulesSection";
import { UseCasesSection } from "@/components/landing/UseCasesSection";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default async function HomePage() {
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
      <main className="flex-1">
        <HeroSection />
        <WhatIsHackPrep />
        <WorkflowSection />
        <ModulesSection />
        <UseCasesSection />
        <ComparisonSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </>
  );
}
