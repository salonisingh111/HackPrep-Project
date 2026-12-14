import type { ProjectValidationReport } from "./types";

const LEVEL_NAMES: Record<1 | 2 | 3, string> = {
  1: "Blocked / Oversized",
  2: "Workable with fixes",
  3: "Ready",
};

export function summarizeRevisionChanges(
  prevReport: ProjectValidationReport,
  nextReport: ProjectValidationReport
): string[] {
  const changes: string[] = [];

  if (prevReport.verdict.label !== nextReport.verdict.label) {
    changes.push(`Verdict changed from "${prevReport.verdict.label}" to "${nextReport.verdict.label}".`);
  }

  for (const nextCheck of nextReport.readiness_checks) {
    const prevCheck = prevReport.readiness_checks.find((c) => c.name === nextCheck.name);
    if (!prevCheck) continue;
    if (prevCheck.level !== nextCheck.level) {
      const label = nextCheck.name.replace("_", " ");
      changes.push(
        `${label}: level ${prevCheck.level} (${LEVEL_NAMES[prevCheck.level]}) -> level ${nextCheck.level} (${LEVEL_NAMES[nextCheck.level]}).`
      );
    }
  }

  const prevMustCount = prevReport.features.must_have.length;
  const nextMustCount = nextReport.features.must_have.length;
  if (prevMustCount !== nextMustCount) {
    changes.push(`Must-have MVP scope adjusted (${prevMustCount} -> ${nextMustCount} items).`);
  }

  if (prevReport.risks.length !== nextReport.risks.length) {
    changes.push(`Tracked risks updated (${prevReport.risks.length} -> ${nextReport.risks.length}).`);
  }

  if (changes.length === 0) {
    changes.push("Revalidated with updated inputs; verdict and readiness levels stayed steady.");
  }

  return changes;
}
