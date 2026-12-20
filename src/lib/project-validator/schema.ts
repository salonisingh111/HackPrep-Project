import { parseDevelopmentTime, validateAndRepairBuildPlan } from "./time-scale";
import type {
  FeasibilityFactor,
  FeasibilityStatus,
  FeatureEffort,
  FixItemPriority,
  FixItemType,
  FixTargetField,
  JudgingCoverageStatus,
  JudgingCriterionCheck,
  ProjectValidationReport,
  ProjectValidatorInput,
  ReadinessCheckName,
  ReadinessLevel,
  RiskSeverity,
  ValidatorFeatureItem,
  ValidatorFixItem,
} from "./types";

const MAX_SHORT = 160;
const MAX_MED = 600;
const MAX_LONG = 2000;

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

function cleanArr(val: unknown, maxItems = 12, maxItemLen = 140): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    const s = cleanStr(item, maxItemLen);
    if (s && !seen.has(s.toLowerCase())) {
      seen.add(s.toLowerCase());
      out.push(s);
    }
    if (out.length >= maxItems) break;
  }
  return out;
}

const VALID_TARGET_FIELDS = new Set<FixTargetField>([
  "proposedSolution",
  "problemStatement",
  "techStack",
  "teamSkills",
  "targetUsers",
  "judgingCriteria",
]);

function normalizeSectionId(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("1") || s.includes("idea")) return "sec-1";
  if (s.includes("2") || s.includes("feasib")) return "sec-2";
  if (s.includes("3") || s.includes("featur")) return "sec-3";
  if (s.includes("4") || s.includes("skill")) return "sec-4";
  if (s.includes("5") || s.includes("risk")) return "sec-5";
  if (s.includes("judg")) return "sec-judging";
  if (s.includes("6") || s.includes("recommend") || s.includes("next")) return "sec-6";
  return "sec-1";
}

function normalizeFeatureList(val: unknown): ValidatorFeatureItem[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: ValidatorFeatureItem[] = [];
  for (const item of val) {
    let title = "";
    let effort: FeatureEffort = "Medium";
    if (typeof item === "string") {
      title = cleanStr(item, 140);
    } else if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>;
      title = cleanStr(obj.title ?? obj.name, 140);
      const rawEffort = cleanStr(obj.effort, 20);
      if (rawEffort === "Small" || rawEffort === "Medium" || rawEffort === "Large") {
        effort = rawEffort;
      }
    }
    if (title && !seen.has(title.toLowerCase())) {
      seen.add(title.toLowerCase());
      out.push({ title, effort });
    }
    if (out.length >= 10) break;
  }
  return out;
}

export function validateValidatorInput(
  raw: unknown
): { input: ProjectValidatorInput; error: null } | { input: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { input: null, error: "Invalid request payload." };
  }
  const obj = raw as Record<string, unknown>;

  const projectName = cleanStr(obj.projectName, 100);
  const domain = cleanStr(obj.domain, 80);
  const problemStatement = cleanStr(obj.problemStatement, MAX_LONG);
  const proposedSolution = cleanStr(obj.proposedSolution, MAX_LONG);
  const targetUsers = cleanStr(obj.targetUsers, 200);
  const teamSize = cleanStr(obj.teamSize, 60);
  const developmentTime = cleanStr(obj.developmentTime, 80);
  const judgingCriteria = cleanStr(obj.judgingCriteria, MAX_MED);
  const techStack = cleanArr(obj.techStack, 14, 50);
  const teamSkills = cleanArr(obj.teamSkills, 20, 50);
  const projectId =
    typeof obj.projectId === "string" && /^[0-9a-f-]{36}$/i.test(obj.projectId.trim())
      ? obj.projectId.trim()
      : null;
  const sourceIdeaId =
    typeof obj.sourceIdeaId === "string" && /^[0-9a-f-]{36}$/i.test(obj.sourceIdeaId.trim())
      ? obj.sourceIdeaId.trim()
      : null;
  const sourceIdeaTitle = cleanStr(obj.sourceIdeaTitle, 120) || null;

  if (projectName.length < 2) return { input: null, error: "Project name must be at least 2 characters." };
  if (domain.length < 2) return { input: null, error: "Project domain is required." };
  if (problemStatement.length < 10) return { input: null, error: "Problem statement must be at least 10 characters." };
  if (proposedSolution.length < 10) return { input: null, error: "Proposed solution must be at least 10 characters." };
  if (!teamSize) return { input: null, error: "Team size is required." };
  if (!developmentTime) return { input: null, error: "Development time is required." };

  return {
    input: {
      projectId,
      sourceIdeaId,
      sourceIdeaTitle,
      projectName,
      domain,
      problemStatement,
      proposedSolution,
      targetUsers,
      teamSize,
      developmentTime,
      techStack,
      teamSkills,
      judgingCriteria,
    },
    error: null,
  };
}

const READINESS_NAMES: ReadinessCheckName[] = [
  "problem_clarity",
  "scope_fit",
  "skill_readiness",
  "risk_control",
];

const FEASIBILITY_FACTORS: FeasibilityFactor[] = [
  "time",
  "team_size",
  "complexity",
  "resources",
  "dependencies",
  "limitations",
];

const READINESS_LABEL_BY_LEVEL: Record<1 | 2 | 3, string> = {
  1: "Blocked",
  2: "Needs fixes",
  3: "Ready",
};

function normalizeFixItems(
  rawFixItems: unknown,
  legacyFixFirst: string[]
): ValidatorFixItem[] {
  if (Array.isArray(rawFixItems)) {
    const out: ValidatorFixItem[] = [];
    for (let i = 0; i < rawFixItems.length; i++) {
      const row = rawFixItems[i];
      if (!row || typeof row !== "object") continue;
      const r = row as Record<string, unknown>;
      const title = cleanStr(r.title, 180);
      if (!title) continue;
      const type: FixItemType = r.type === "missing_info" ? "missing_info" : "action";
      const priority: FixItemPriority = r.priority === "critical" ? "critical" : "recommended";
      const source_section = normalizeSectionId(cleanStr(r.source_section, 40) || "sec-1");
      const suggested_value = cleanStr(r.suggested_value, 400) || undefined;
      const rawField = cleanStr(r.field_to_update, 40) as FixTargetField;
      const field_to_update = VALID_TARGET_FIELDS.has(rawField) ? rawField : undefined;

      out.push({
        id: cleanStr(r.id, 60) || `fix-${i + 1}`,
        type,
        priority,
        title,
        source_section,
        suggested_value,
        field_to_update,
      });
      if (out.length >= 6) break;
    }
    if (out.length > 0) return out;
  }

  return legacyFixFirst.slice(0, 5).map((title, idx) => ({
    id: `fix-${idx + 1}`,
    type: "action",
    priority: idx === 0 ? "critical" : "recommended",
    title,
    source_section: "sec-1",
    suggested_value: title,
    field_to_update: "proposedSolution",
  }));
}

export interface ValidateReportOptions {
  developmentTime?: string;
  judgingCriteria?: string;
  isFreshAiOutput?: boolean;
  allowBuildPlanRepair?: boolean;
}

export function validateValidationReportJson(
  raw: unknown,
  userTeamSkills: string[],
  options: ValidateReportOptions = {}
): { report: ProjectValidationReport; error: null } | { report: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { report: null, error: "Validation output is not an object." };
  }
  const obj = raw as Record<string, unknown>;
  const isFresh = Boolean(options.isFreshAiOutput);
  const scale = parseDevelopmentTime(options.developmentTime ?? "2 Weeks");

  const overviewObj = (obj.overview ?? {}) as Record<string, unknown>;
  const verdictObj = (obj.verdict ?? {}) as Record<string, unknown>;
  const ideaObj = (obj.idea_analysis ?? {}) as Record<string, unknown>;
  const featObj = (obj.features ?? {}) as Record<string, unknown>;
  const skillObj = (obj.skills ?? {}) as Record<string, unknown>;
  const recObj = (obj.recommendations ?? {}) as Record<string, unknown>;

  const overviewSummary = cleanStr(overviewObj.summary, MAX_MED);
  const verdictLabel = cleanStr(verdictObj.label, 80);
  const originalAssessment = cleanStr(verdictObj.original_idea_assessment, MAX_MED) || overviewSummary;
  const verdictReason = cleanStr(verdictObj.reason, MAX_MED) || originalAssessment;
  const mvpSummary = cleanStr(featObj.mvp_summary, MAX_MED);
  const recommendedMvpSummary =
    cleanStr(verdictObj.recommended_mvp_summary, MAX_MED) || mvpSummary;

  if (!overviewSummary || !verdictLabel) {
    return { report: null, error: "Missing overview summary or verdict label." };
  }
  if (isFresh && (!cleanStr(verdictObj.original_idea_assessment, MAX_MED) || !cleanStr(verdictObj.recommended_mvp_summary, MAX_MED))) {
    return { report: null, error: "Verdict must include original_idea_assessment and recommended_mvp_summary." };
  }

  const rawChecks = Array.isArray(obj.readiness_checks) ? obj.readiness_checks : [];
  const hasSkills = userTeamSkills.length > 0;

  const readiness_checks = READINESS_NAMES.map((expectedName) => {
    const found = rawChecks.find(
      (c): c is Record<string, unknown> => Boolean(c && typeof c === "object" && (c as Record<string, unknown>).name === expectedName)
    );
    if (expectedName === "skill_readiness" && !hasSkills) {
      return {
        name: "skill_readiness" as const,
        level: null as ReadinessLevel,
        label: "Not assessed",
        reason: "Add your team skills to assess this.",
      };
    }
    const rawLevel = found ? Number(found.level) : NaN;
    const level: ReadinessLevel = rawLevel === 1 || rawLevel === 2 || rawLevel === 3 ? rawLevel : null;
    const fallbackLabel = level ? READINESS_LABEL_BY_LEVEL[level] : "Needs fixes";
    return {
      name: expectedName,
      level: level ?? 2,
      label: cleanStr(found?.label, 40) || fallbackLabel,
      reason: cleanStr(found?.reason, 220),
    };
  });

  for (const check of readiness_checks) {
    if (!check.reason) {
      return { report: null, error: `Readiness check "${check.name}" is missing reason.` };
    }
  }

  const rawFeasibility = Array.isArray(obj.feasibility) ? obj.feasibility : [];
  const feasibility = FEASIBILITY_FACTORS.map((factor) => {
    const found = rawFeasibility.find(
      (f): f is Record<string, unknown> => Boolean(f && typeof f === "object" && (f as Record<string, unknown>).factor === factor)
    );
    const statusRaw = found?.status;
    const status: FeasibilityStatus =
      statusRaw === "workable" || statusRaw === "tight" || statusRaw === "needs_attention"
        ? statusRaw
        : "tight";
    return {
      factor,
      status,
      explanation: cleanStr(found?.explanation, 280),
    };
  });
  if (feasibility.some((f) => !f.explanation)) {
    return { report: null, error: "Every feasibility factor requires an explanation." };
  }

  const rawRisks = Array.isArray(obj.risks) ? obj.risks : [];
  const risks = rawRisks
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
    .slice(0, 8)
    .map((r) => ({
      title: cleanStr(r.title, 140),
      category: cleanStr(r.category, 60) || "Technical",
      likelihood: (r.likelihood === "low" || r.likelihood === "medium" || r.likelihood === "high"
        ? r.likelihood
        : "medium") as RiskSeverity,
      impact: (r.impact === "low" || r.impact === "medium" || r.impact === "high"
        ? r.impact
        : "medium") as RiskSeverity,
      mitigation: cleanStr(r.mitigation, 280),
    }))
    .filter((r) => r.title && r.mitigation);
  if (risks.length < 2) {
    return { report: null, error: "Expected at least 2 validated risks." };
  }

  const rawBuildPlan = Array.isArray(obj.build_plan) ? obj.build_plan : [];
  const allowRepair = options.allowBuildPlanRepair ?? !isFresh;
  const planCheck = validateAndRepairBuildPlan(rawBuildPlan, scale, allowRepair);
  if (planCheck.error) {
    return { report: null, error: planCheck.error };
  }

  const enteredSkillsLower = new Set(userTeamSkills.map((s) => s.toLowerCase()));
  const returnedAvailable = cleanArr(skillObj.available, 15, 60);
  const available = !hasSkills
    ? []
    : returnedAvailable.filter((s) =>
        [...enteredSkillsLower].some((u) => s.toLowerCase().includes(u) || u.includes(s.toLowerCase()))
      );
  const missing = hasSkills ? cleanArr(skillObj.missing, 15, 60) : [];

  const verdictFixFirst = cleanArr(verdictObj.fix_first, 5, MAX_SHORT);
  const fix_items = normalizeFixItems(obj.fix_items, verdictFixFirst);
  if (isFresh && (!Array.isArray(obj.fix_items) || obj.fix_items.length === 0)) {
    return { report: null, error: "Report must include structured fix_items." };
  }

  const hasJudgingInput = Boolean((options.judgingCriteria ?? "").trim());
  const rawJudging = Array.isArray(obj.judging_criteria_check) ? obj.judging_criteria_check : [];
  const judging_criteria_check: JudgingCriterionCheck[] = !hasJudgingInput
    ? []
    : rawJudging
        .filter((j): j is Record<string, unknown> => Boolean(j && typeof j === "object"))
        .slice(0, 8)
        .map((j) => {
          const s = cleanStr(j.status, 30);
          const status: JudgingCoverageStatus =
            s === "covered" || s === "partly" || s === "not_covered" ? s : "partly";
          return {
            criterion: cleanStr(j.criterion, 160),
            status,
            reason: cleanStr(j.reason, 260),
          };
        })
        .filter((j) => j.criterion && j.reason);

  const report: ProjectValidationReport = {
    overview: { summary: overviewSummary },
    verdict: {
      original_idea_assessment: originalAssessment,
      label: verdictLabel,
      reason: verdictReason,
      what_works: cleanArr(verdictObj.what_works, 4, MAX_SHORT),
      fix_first: verdictFixFirst,
      build_first: cleanArr(verdictObj.build_first, 4, MAX_SHORT),
      avoid: cleanArr(verdictObj.avoid, 4, MAX_SHORT),
      recommended_mvp_summary: recommendedMvpSummary,
    },
    readiness_checks,
    fix_items,
    idea_analysis: {
      problem_clarity: cleanStr(ideaObj.problem_clarity, MAX_MED),
      target_users: cleanStr(ideaObj.target_users, MAX_MED),
      solution_fit: cleanStr(ideaObj.solution_fit, MAX_MED),
      strengths: cleanArr(ideaObj.strengths, 6, MAX_SHORT),
      weaknesses: cleanArr(ideaObj.weaknesses, 6, MAX_SHORT),
      missing_information: cleanArr(ideaObj.missing_information, 6, MAX_SHORT),
      improvements: cleanArr(ideaObj.improvements, 6, MAX_SHORT),
    },
    feasibility,
    features: {
      must_have: normalizeFeatureList(featObj.must_have),
      optional: normalizeFeatureList(featObj.optional),
      postpone_or_remove: normalizeFeatureList(featObj.postpone_or_remove),
      mvp_summary: mvpSummary || recommendedMvpSummary,
    },
    skills: {
      required: cleanArr(skillObj.required, 12, 60),
      available: available.length > 0 ? available : userTeamSkills,
      missing,
      learning_plan: cleanArr(skillObj.learning_plan, 6, MAX_SHORT),
    },
    risks,
    recommendations: {
      improvements: cleanArr(recObj.improvements, 6, MAX_SHORT),
      next_steps: cleanArr(recObj.next_steps, 6, MAX_SHORT),
      assumptions_to_verify: cleanArr(recObj.assumptions_to_verify, 6, MAX_SHORT),
    },
    judging_criteria_check,
    build_plan: planCheck.phases,
  };

  if (
    !report.idea_analysis.problem_clarity ||
    !report.idea_analysis.solution_fit ||
    report.features.must_have.length === 0
  ) {
    return { report: null, error: "Validation output omitted core analysis or must-have features." };
  }

  return { report, error: null };
}
