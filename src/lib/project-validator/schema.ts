import type {
  FeasibilityFactorName,
  FeasibilityStatus,
  ProjectValidationReport,
  ProjectValidatorInput,
  ReadinessCheckName,
  ReadinessLevel,
  RiskScale,
} from "./types";

const READINESS_NAMES: readonly ReadinessCheckName[] = [
  "problem_clarity",
  "scope_fit",
  "skill_readiness",
  "risk_control",
];

const FEASIBILITY_FACTORS: readonly FeasibilityFactorName[] = [
  "time",
  "team_size",
  "complexity",
  "resources",
  "dependencies",
  "limitations",
];

const FEASIBILITY_STATUSES: readonly FeasibilityStatus[] = ["workable", "tight", "needs_attention"];
const RISK_SCALES: readonly RiskScale[] = ["low", "medium", "high"];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

export function parseCsvOrArray(val: unknown, maxItems = 20): string[] {
  if (Array.isArray(val)) {
    return val
      .filter((v): v is string => typeof v === "string")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof val === "string") {
    return val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

function cleanArray(val: unknown, minItems: number, maxItems: number): string[] | null {
  if (!Array.isArray(val)) return null;
  const items = val
    .filter((v): v is string => typeof v === "string")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, maxItems);
  return items.length >= minItems ? items : null;
}

function containsFakePercentOrScore(text: string): boolean {
  return /\b\d{1,3}\s?%/.test(text) || /\b\d+(\.\d+)?\s*\/\s*(10|100)\b/.test(text);
}

export function validateProjectValidatorInput(
  raw: unknown
): { data: ProjectValidatorInput; error: null } | { data: null; error: string } {
  if (!raw || typeof raw !== "object") {
    return { data: null, error: "Invalid validation request payload." };
  }
  const obj = raw as Record<string, unknown>;
  const rawSourceId = typeof obj.sourceIdeaId === "string" ? obj.sourceIdeaId.trim() : "";

  const input: ProjectValidatorInput = {
    projectName: cleanStr(obj.projectName, 140),
    domain: cleanStr(obj.domain ?? obj.projectDomain, 100),
    problemStatement: cleanStr(obj.problemStatement, 2500),
    proposedSolution: cleanStr(obj.proposedSolution, 2500),
    teamSize: cleanStr(obj.teamSize, 80),
    developmentTime: cleanStr(obj.developmentTime, 80),
    targetUsers: cleanStr(obj.targetUsers, 200),
    techStack: parseCsvOrArray(obj.techStack ?? obj.preferredStack, 15),
    teamSkills: parseCsvOrArray(obj.teamSkills, 20),
    judgingCriteria: cleanStr(obj.judgingCriteria, 1000),
    sourceIdeaId: UUID_REGEX.test(rawSourceId) ? rawSourceId : null,
  };

  if (input.projectName.length < 2) {
    return { data: null, error: "Please enter a project name (at least 2 characters)." };
  }
  if (!input.domain) {
    return { data: null, error: "Please specify a project domain." };
  }
  if (input.problemStatement.length < 10) {
    return { data: null, error: "Please enter a problem statement (at least 10 characters)." };
  }
  if (input.proposedSolution.length < 10) {
    return { data: null, error: "Please enter a proposed solution (at least 10 characters)." };
  }
  if (!input.teamSize) {
    return { data: null, error: "Please specify your team size." };
  }
  if (!input.developmentTime) {
    return { data: null, error: "Please specify your development time." };
  }

  return { data: input, error: null };
}

function normalizeAvailableSkills(aiAvailable: string[], userSkills: string[]): string[] {
  if (userSkills.length === 0) return [];
  const lowerUserSkills = userSkills.map((s) => s.toLowerCase());
  const matched = aiAvailable.filter((skill) => {
    const low = skill.toLowerCase();
    return lowerUserSkills.some((u) => low.includes(u) || u.includes(low));
  });
  return matched.length > 0 ? matched : [...userSkills];
}

export function validateValidationReportJson(
  parsed: unknown,
  userTeamSkills: string[]
): { report: ProjectValidationReport; error: null } | { report: null; error: string } {
  if (!parsed || typeof parsed !== "object") {
    return { report: null, error: "AI response was not a JSON object." };
  }
  const obj = parsed as Record<string, unknown>;
  const overviewObj = obj.overview as Record<string, unknown> | undefined;
  const verdictObj = obj.verdict as Record<string, unknown> | undefined;
  const ideaObj = obj.idea_analysis as Record<string, unknown> | undefined;
  const featuresObj = obj.features as Record<string, unknown> | undefined;
  const skillsObj = obj.skills as Record<string, unknown> | undefined;
  const recObj = obj.recommendations as Record<string, unknown> | undefined;

  if (!overviewObj || !verdictObj || !ideaObj || !featuresObj || !skillsObj || !recObj) {
    return { report: null, error: "Missing top-level report sections." };
  }

  const summary = cleanStr(overviewObj.summary, 600);
  const verdictLabel = cleanStr(verdictObj.label, 80);
  const whatWorks = cleanStr(verdictObj.what_works, 400);
  const fixFirst = cleanStr(verdictObj.fix_first, 400);
  const buildFirst = cleanStr(verdictObj.build_first, 400);
  const avoid = cleanStr(verdictObj.avoid, 400);

  if (!summary || !verdictLabel || !whatWorks || !fixFirst || !buildFirst || !avoid) {
    return { report: null, error: "Incomplete overview or verdict section." };
  }
  if (containsFakePercentOrScore(summary) || containsFakePercentOrScore(verdictLabel)) {
    return { report: null, error: "Verdict or overview must not contain percentage scores." };
  }

  if (!Array.isArray(obj.readiness_checks) || obj.readiness_checks.length !== 4) {
    return { report: null, error: "Expected exactly 4 readiness checks." };
  }

  const readiness_checks = obj.readiness_checks
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
    .map((r) => {
      const name = READINESS_NAMES.find((n) => n === r.name);
      const level = r.level === 1 || r.level === 2 || r.level === 3 ? (r.level as ReadinessLevel) : null;
      const label = cleanStr(r.label, 60);
      const reason = cleanStr(r.reason, 300);
      if (!name || !level || !label || !reason) return null;
      return { name, level, label, reason };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  if (readiness_checks.length !== 4 || new Set(readiness_checks.map((c) => c.name)).size !== 4) {
    return { report: null, error: "Invalid readiness check names, levels (1-3), or reasons." };
  }

  const problemClarity = cleanStr(ideaObj.problem_clarity, 400);
  const targetUsers = cleanStr(ideaObj.target_users, 300);
  const solutionFit = cleanStr(ideaObj.solution_fit, 400);
  const strengths = cleanArray(ideaObj.strengths, 1, 6);
  const weaknesses = cleanArray(ideaObj.weaknesses, 1, 6);
  const missingInfo = cleanArray(ideaObj.missing_information, 0, 6);
  const ideaImprovements = cleanArray(ideaObj.improvements, 1, 6);
  if (!problemClarity || !targetUsers || !solutionFit || !strengths || !weaknesses || !missingInfo || !ideaImprovements) {
    return { report: null, error: "Incomplete idea_analysis section." };
  }

  if (!Array.isArray(obj.feasibility) || obj.feasibility.length < 4) {
    return { report: null, error: "Incomplete feasibility array." };
  }
  const feasibility = obj.feasibility
    .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === "object"))
    .map((f) => {
      const factor = FEASIBILITY_FACTORS.find((n) => n === f.factor);
      const status = FEASIBILITY_STATUSES.find((s) => s === f.status);
      const explanation = cleanStr(f.explanation, 320);
      if (!factor || !status || !explanation) return null;
      return { factor, status, explanation };
    })
    .filter((f): f is NonNullable<typeof f> => f !== null);

  if (feasibility.length < 4) {
    return { report: null, error: "Invalid feasibility entries." };
  }

  const mustHave = cleanArray(featuresObj.must_have, 1, 7);
  const optional = cleanArray(featuresObj.optional, 0, 6);
  const postponeOrRemove = cleanArray(featuresObj.postpone_or_remove, 0, 6);
  const mvpSummary = cleanStr(featuresObj.mvp_summary, 400);
  if (!mustHave || !optional || !postponeOrRemove || !mvpSummary) {
    return { report: null, error: "Incomplete features MVP breakdown." };
  }

  const reqSkills = cleanArray(skillsObj.required, 1, 10);
  const aiAvail = cleanArray(skillsObj.available, 0, 15) ?? [];
  const missingSkills = cleanArray(skillsObj.missing, 0, 10);
  const learningPlan = cleanArray(skillsObj.learning_plan, 0, 8);
  if (!reqSkills || !missingSkills || !learningPlan) {
    return { report: null, error: "Incomplete skills assessment." };
  }

  if (!Array.isArray(obj.risks) || obj.risks.length < 1) {
    return { report: null, error: "At least one risk item is required." };
  }
  const risks = obj.risks
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
    .map((r) => {
      const title = cleanStr(r.title, 160);
      const category = cleanStr(r.category, 80);
      const likelihood = RISK_SCALES.find((s) => s === r.likelihood);
      const impact = RISK_SCALES.find((s) => s === r.impact);
      const mitigation = cleanStr(r.mitigation, 360);
      if (!title || !category || !likelihood || !impact || !mitigation) return null;
      return { title, category, likelihood, impact, mitigation };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);

  if (risks.length < 1) {
    return { report: null, error: "Invalid risks payload." };
  }

  const recImprovements = cleanArray(recObj.improvements, 1, 6);
  const nextSteps = cleanArray(recObj.next_steps, 1, 6);
  const assumptions = cleanArray(recObj.assumptions_to_verify, 1, 6);
  if (!recImprovements || !nextSteps || !assumptions) {
    return { report: null, error: "Incomplete recommendations section." };
  }

  if (!Array.isArray(obj.build_plan) || obj.build_plan.length < 2) {
    return { report: null, error: "Expected at least 2 build_plan phases." };
  }
  const build_plan = obj.build_plan
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
    .map((p) => {
      const phase = cleanStr(p.phase, 140);
      const start_day = Number(p.start_day);
      const end_day = Number(p.end_day);
      if (!phase || !Number.isFinite(start_day) || !Number.isFinite(end_day) || start_day < 1 || end_day < start_day) {
        return null;
      }
      return { phase, start_day: Math.round(start_day), end_day: Math.round(end_day) };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null);

  if (build_plan.length < 2) {
    return { report: null, error: "Invalid build_plan day ranges." };
  }

  return {
    report: {
      overview: { summary },
      verdict: {
        label: verdictLabel,
        what_works: whatWorks,
        fix_first: fixFirst,
        build_first: buildFirst,
        avoid,
      },
      readiness_checks,
      idea_analysis: {
        problem_clarity: problemClarity,
        target_users: targetUsers,
        solution_fit: solutionFit,
        strengths,
        weaknesses,
        missing_information: missingInfo,
        improvements: ideaImprovements,
      },
      feasibility,
      features: {
        must_have: mustHave,
        optional,
        postpone_or_remove: postponeOrRemove,
        mvp_summary: mvpSummary,
      },
      skills: {
        required: reqSkills,
        available: normalizeAvailableSkills(aiAvail, userTeamSkills),
        missing: missingSkills,
        learning_plan: learningPlan,
      },
      risks,
      recommendations: {
        improvements: recImprovements,
        next_steps: nextSteps,
        assumptions_to_verify: assumptions,
      },
      build_plan,
    },
    error: null,
  };
}
