const PILLARS = [
  { label: "01", title: "Project ideation", detail: "Generate or validate realistic concepts" },
  { label: "02", title: "Technical planning", detail: "Scope MVPs and system architecture" },
  { label: "03", title: "Team collaboration", detail: "Match builders by complementary skills" },
  { label: "04", title: "Developer resources", detail: "Access APIs, datasets, and winning archives" },
  { label: "05", title: "Project execution", detail: "Track tasks, milestones, and submissions" },
] as const;

export function WhatIsHackPrep() {
  return (
    <section id="what-is-hackprep" className="py-16 lg:py-24">
      <div className="mx-auto w-[min(92vw,1340px)] border-t border-[#9BEBC7]/15 pt-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9BEBC7]">
              What Is HackPrep?
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#F4F5F2] sm:text-4xl lg:leading-[1.15]">
              One Platform. Every Step of Your Hackathon Journey.
            </h2>
            <p className="text-base leading-relaxed text-[#A5B0AA]">
              Instead of scattering ideas across notes, chats, spreadsheets, and docs, HackPrep
              unifies your entire preparation and build lifecycle in one developer-first workspace.
            </p>
          </div>

          <div className="lg:col-span-7">
            <dl className="divide-y divide-[#9BEBC7]/12 border-y border-[#9BEBC7]/15">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.label}
                  className="grid gap-2 py-4 sm:grid-cols-[44px_180px_1fr] sm:items-baseline sm:gap-4"
                >
                  <dt className="text-xs font-semibold text-[#62E6AE]">{pillar.label}</dt>
                  <dd className="text-base font-semibold text-[#F4F5F2]">{pillar.title}</dd>
                  <dd className="text-sm text-[#A5B0AA]">{pillar.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
