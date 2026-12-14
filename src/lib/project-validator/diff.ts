import type { ProjectValidationReport } from "./types";

const LEVEL_NAMES: Record<1 | 2 | 3, string> = {
  1: "Blocked or oversized",
  2: "Workable with fixes",
  3: "Ready",
};

export interface StructuredRevisionDiff {
  summary: string[];
  readinessChanges: string[];
  riskChanges: string[];
  featureChanges: string[];
}

export function computeStructuredRevisionDiff(
  prevReport: ProjectValidationReport,
  nextReport: ProjectValidationReport
): StructuredRevisionDiff {
  const readinessChanges: string[] = [];
  const riskChanges: string[] = [];
  const featureChanges: string[] = [];

  if (prevReport.verdict.label !== nextReport.verdict.label) {
    readinessChanges.push(`Verdict updated: "${prevReport.verdict.label}" -> "${nextReport.verdict.label}".`);
  }

  for (const nextCheck of nextReport.readiness_checks) {
    const prevCheck = prevReport.readiness_checks.find((c) => c.name === nextCheck.name);
    if (!prevCheck) continue;
    if (prevCheck.level !== nextCheck.level) {
      readinessChanges.push(
        `${nextCheck.name.replace("_", " ")}: level ${prevCheck.level} (${LEVEL_NAMES[prevCheck.level]}) -> level ${nextCheck.level} (${LEVEL_NAMES[nextCheck.level]}).`
      );
    }
  }

  const prevRiskTitles = new Set(prevReport.risks.map((r) => r.title.toLowerCase()));
  const nextRiskTitles = new Set(nextReport.risks.map((r) => r.title.toLowerCase()));
  for (const r of nextReport.risks) {
    if (!prevRiskTitles.has(r.title.toLowerCase())) {
      riskChanges.push(`Added risk: ${r.title}`);
    } else {
      const old = prevReport.risks.find((p) => p.title.toLowerCase() === r.title.toLowerCase());
      if (old && old.impact !== r.impact) {
        riskChanges.push(`${r.title} impact: ${old.impact} -> ${r.impact}`);
      }
    }
  }
  for (const r of prevReport.risks) {
    if (!nextRiskTitles.has(r.title.toLowerCase())) {
      riskChanges.push(`Resolved risk: ${r.title}`);
    }
  }

  const prevMust = new Set(prevReport.features.must_have.map((f) => f.toLowerCase()));
  const nextMust = new Set(nextReport.features.must_have.map((f) => f.toLowerCase()));
  for (const f of nextReport.features.must_have) {
    if (!prevMust.has(f.toLowerCase())) featureChanges.push(`Added to MVP: ${f}`);
  }
  for (const f of prevReport.features.must_have) {
    if (!nextMust.has(f.toLowerCase())) featureChanges.push(`Deferred/removed from MVP: ${f}`);
  }

  const summary = [...readinessChanges, ...riskChanges, ...featureChanges];
  if (summary.length === 0) {
    summary.push("Revalidated with updated draft; readiness levels, risks, and MVP features held steady.");
  }

  return { summary, readinessChanges, riskChanges, featureChanges };
}

export function summarizeRevisionChanges(
  prevReport: ProjectValidationReport,
  nextReport: ProjectValidationReport
): string[] {
  return computeStructuredRevisionDiff(prevReport, nextReport).summary;
}
