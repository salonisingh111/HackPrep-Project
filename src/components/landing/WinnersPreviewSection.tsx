import Link from "next/link";
import { ArrowRight, ExternalLink, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface VerifiedWinnerRecord {
  id: string;
  hackathon_name: string;
  organizer?: string | null;
  year: number;
  project_name: string;
  problem_domain?: string | null;
  problem_statement: string;
  description: string;
  tech_stack: string[];
  repo_or_demo_url: string | null;
}

interface WinnersPreviewSectionProps {
  winners: VerifiedWinnerRecord[];
  isSupabaseConfigured: boolean;
}

export function WinnersPreviewSection({
  winners,
  isSupabaseConfigured,
}: WinnersPreviewSectionProps) {
  return (
    <section id="hackathon-archive" className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)]">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
              Hackathon Archive Preview
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl">
              Verified Hackathon Archive
            </h2>
            <p className="text-base text-[#A5B0AA]">
              Inspect verified historical winning projects from Resource Hub to study real problem
              domains, technology stacks, and shipped repositories.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="#hero-login">
              Explore Hackathon Archive
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {winners.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {winners.map((winner) => (
              <Card key={winner.id} className="flex flex-col justify-between p-6">
                <CardHeader className="p-0 pb-4">
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#62E6AE]">
                    <span>
                      {winner.hackathon_name}
                      {winner.organizer ? ` · ${winner.organizer}` : ""}
                    </span>
                    <span>{winner.year}</span>
                  </div>
                  <CardTitle>{winner.project_name}</CardTitle>
                  <CardDescription className="text-[#9BEBC7]">
                    {winner.problem_domain ?? winner.problem_statement}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 p-0">
                  <p className="text-sm text-[#A5B0AA]">{winner.description}</p>
                  {winner.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {winner.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[#9BEBC7]/15 bg-[#050B09] px-2.5 py-1 text-xs text-[#A5B0AA]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {winner.repo_or_demo_url && (
                    <Button asChild variant="link" className="px-0">
                      <Link
                        href={winner.repo_or_demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Public Repository / Demo
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed border-[#9BEBC7]/25 bg-[#0B1511]/80 p-6">
            <CardContent className="flex flex-col items-start gap-4 p-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#62E6AE]/25 bg-[#101B16] text-[#62E6AE]">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-[#F4F5F2]">
                    No Verified Hackathon Records Published Yet
                  </h3>
                  <p className="max-w-2xl text-sm text-[#A5B0AA]">
                    {isSupabaseConfigured
                      ? "Add verified entries (`is_verified = true`) to the `hackathon_winners` table in Supabase to display historical winning projects here."
                      : "Verified hackathon winners will appear here once Supabase is configured with verified `hackathon_winners` records. HackPrep never displays fabricated winners or placeholder repository links."}
                  </p>
                </div>
              </div>
              <Button asChild variant="secondary">
                <Link href="#hero-login">Explore Hackathon Archive</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
