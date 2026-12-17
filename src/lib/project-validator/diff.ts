import type {
  ProjectValidationReport,
  ReadinessCheckName,
  ReadinessLevel,
} from "./types";

const CHECK_TITLES: Record<ReadinessCheckName, string> = {
  problem_clarity: "Problem clarity",
  scope_fit: "Scope fit",
  skill_readiness: "Skill readiness",
  risk_control: "Risk control",
};

function formatLevel(level: ReadinessLevel): string {
  if (level === null) return "Not assessed";
  return `Level ${level}`;
}

export interface StructuredRevisionDiff {
  verdictChanged: boolean;
  readinessMoved: string[];
  resolvedFixes: string[];
  addedFixes: string[];
  featuresChanged: string[];
  risksChanged: string[];
  changedCheckNames: string[];
}

/**
 * Computes structured revision-to-revision changes for the "What changed" panel.
 */
export function computeStructuredRevisionDiff(
  prevReport: ProjectValidationReport,
  nextReport: ProjectValidationReport
): StructuredRevisionDiff {
  const readinessMoved: string[] = [];
  const changedCheckNames: string[] = [];

  for (const nextCheck of nextReport.readiness_checks) {
    const prevCheck = prevReport.readiness_checks.find((c) => c.name === nextCheck.name);
    if (prevCheck && prevCheck.level !== nextCheck.level) {
      readinessMoved.push(
        `${CHECK_TITLES[nextCheck.name]} moved from ${formatLevel(prevCheck.level)} (${prevCheck.label}) to ${formatLevel(nextCheck.level)} (${nextCheck.label}).`
      );
      changedCheckNames.push(nextCheck.name);
    }
  }

  const prevFixes = new Set(prevReport.fix_items.map((f) => f.title.toLowerCase()));
  const nextFixes = new Set(nextReport.fix_items.map((f) => f.title.toLowerCase()));

  const resolvedFixes = prevReport.fix_items
    .map((f) => f.title)
    .filter((f) => !nextFixes.has(f.toLowerCase()));
  const addedFixes = nextReport.fix_items
    .map((f) => f.title)
    .filter((f) => !prevFixes.has(f.toLowerCase()));

  const prevMust = new Set(prevReport.features.must_have.map((f) => f.title.toLowerCase()));
  const featuresChanged = nextReport.features.must_have
    .map((f) => f.title)
    .filter((f) => !prevMust.has(f.toLowerCase()))
    .map((f) => `Added must-have feature: ${f}`);

  const prevRisks = new Set(prevReport.risks.map((r) => r.title.toLowerCase()));
  const nextRisks = new Set(nextReport.risks.map((r) => r.title.toLowerCase()));
  const risksChanged = [
    ...nextReport.risks
      .filter((r) => !prevRisks.has(r.title.toLowerCase()))
      .map((r) => `New risk flagged: ${r.title}`),
    ...prevReport.risks
      .filter((r) => !nextRisks.has(r.title.toLowerCase()))
      .map((r) => `Risk resolved: ${r.title}`),
  ];

  return {
    verdictChanged: prevReport.verdict.label !== nextReport.verdict.label,
    readinessMoved,
    resolvedFixes,
    addedFixes,
    featuresChanged,
    risksChanged,
    changedCheckNames,
  };
}

export function summarizeRevisionChanges(
  prevReport: ProjectValidationReport,
  nextReport: ProjectValidationReport
): string[] {
  const diff = computeStructuredRevisionDiff(prevReport, nextReport);
  const items = [
    diff.verdictChanged
      ? `Verdict updated from "${prevReport.verdict.label}" to "${nextReport.verdict.label}".`
      : null,
    ...diff.readinessMoved,
    ...diff.resolvedFixes.map((f) => `Resolved fix: ${f}`),
    ...diff.featuresChanged,
    ...diff.risksChanged.slice(0, 3),
  ].filter((v): v is string => Boolean(v));

  return items.length > 0 ? items : ["Report revalidated against updated project details."];
}
