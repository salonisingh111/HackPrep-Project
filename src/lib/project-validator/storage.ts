import type {
  ProjectValidationReport,
  ProjectValidatorInput,
} from "@/lib/project-validator/types";

export const VALIDATOR_DRAFT_KEY = "hackprep_validator_draft_v2";

export interface LocalValidatorDraft {
  recordId: string | null;
  revision: number;
  input: ProjectValidatorInput;
  validatedInput: ProjectValidatorInput | null;
  report: ProjectValidationReport | null;
  resolvedFixes: string[];
  viewMode: "input" | "report";
}

export function readLocalValidatorDraft(): LocalValidatorDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(VALIDATOR_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalValidatorDraft;
    if (!parsed || typeof parsed !== "object" || !parsed.input) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalValidatorDraft(draft: LocalValidatorDraft): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VALIDATOR_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage quota exceeded
  }
}

export function countInputDifferences(
  a: ProjectValidatorInput,
  b: ProjectValidatorInput | null
): number {
  if (!b) return 0;
  let count = 0;
  const strFields: (keyof ProjectValidatorInput)[] = [
    "projectName",
    "domain",
    "problemStatement",
    "proposedSolution",
    "targetUsers",
    "teamSize",
    "developmentTime",
    "judgingCriteria",
  ];
  for (const key of strFields) {
    if (String(a[key] ?? "").trim() !== String(b[key] ?? "").trim()) count += 1;
  }
  if (a.techStack.join("|") !== b.techStack.join("|")) count += 1;
  if (a.teamSkills.join("|") !== b.teamSkills.join("|")) count += 1;
  return count;
}
