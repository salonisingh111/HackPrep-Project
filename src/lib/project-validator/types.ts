export type ReadinessCheckName =
  | "problem_clarity"
  | "scope_fit"
  | "skill_readiness"
  | "risk_control";

export type ReadinessLevel = 1 | 2 | 3 | null;

export type FeasibilityFactor =
  | "time"
  | "team_size"
  | "complexity"
  | "resources"
  | "dependencies"
  | "limitations";

export type FeasibilityStatus = "workable" | "tight" | "needs_attention";
export type RiskSeverity = "low" | "medium" | "high";
export type ValidationStatus = "draft" | "validated" | "saved";
export type BuildPlanUnit = "hours" | "days";
export type FeatureEffort = "Small" | "Medium" | "Large";
export type JudgingCoverageStatus = "covered" | "partly" | "not_covered";

export type FixItemType = "action" | "missing_info";
export type FixItemPriority = "critical" | "recommended";
export type FixTargetField =
  | "proposedSolution"
  | "problemStatement"
  | "techStack"
  | "teamSkills"
  | "targetUsers"
  | "judgingCriteria";

export interface ProjectValidatorInput {
  projectId?: string | null;
  sourceIdeaId: string | null;
  sourceIdeaTitle?: string | null;
  projectName: string;
  domain: string;
  problemStatement: string;
  proposedSolution: string;
  targetUsers: string;
  teamSize: string;
  developmentTime: string;
  techStack: string[];
  teamSkills: string[];
  judgingCriteria: string;
}

export interface ReadinessCheckItem {
  name: ReadinessCheckName;
  level: ReadinessLevel;
  label: string;
  reason: string;
}

export interface FeasibilityItem {
  factor: FeasibilityFactor;
  status: FeasibilityStatus;
  explanation: string;
}

export interface ValidatorRiskItem {
  title: string;
  category: string;
  likelihood: RiskSeverity;
  impact: RiskSeverity;
  mitigation: string;
}

export interface ValidatorBuildPhase {
  phase: string;
  start: number;
  end: number;
  unit: BuildPlanUnit;
}

export interface ValidatorFeatureItem {
  title: string;
  effort: FeatureEffort;
}

export interface ValidatorFixItem {
  id: string;
  type: FixItemType;
  priority: FixItemPriority;
  title: string;
  source_section: string;
  suggested_value?: string;
  field_to_update?: FixTargetField;
}

export interface JudgingCriterionCheck {
  criterion: string;
  status: JudgingCoverageStatus;
  reason: string;
}

export interface ValidatorVerdict {
  original_idea_assessment: string;
  label: string;
  reason: string;
  what_works: string[];
  fix_first: string[];
  build_first: string[];
  avoid: string[];
  recommended_mvp_summary: string;
}

export interface ProjectValidationReport {
  overview: {
    summary: string;
  };
  verdict: ValidatorVerdict;
  readiness_checks: ReadinessCheckItem[];
  fix_items: ValidatorFixItem[];
  idea_analysis: {
    problem_clarity: string;
    target_users: string;
    solution_fit: string;
    strengths: string[];
    weaknesses: string[];
    missing_information: string[];
    improvements: string[];
  };
  feasibility: FeasibilityItem[];
  features: {
    must_have: ValidatorFeatureItem[];
    optional: ValidatorFeatureItem[];
    postpone_or_remove: ValidatorFeatureItem[];
    mvp_summary: string;
  };
  skills: {
    required: string[];
    available: string[];
    missing: string[];
    learning_plan: string[];
  };
  risks: ValidatorRiskItem[];
  recommendations: {
    improvements: string[];
    next_steps: string[];
    assumptions_to_verify: string[];
  };
  judging_criteria_check: JudgingCriterionCheck[];
  build_plan: ValidatorBuildPhase[];
}

export interface ValidationRevisionEntry {
  id: string;
  revision: number;
  inputSnapshot: ProjectValidatorInput;
  report: ProjectValidationReport;
  changesSummary: string[];
  createdAt: string;
}

export interface SavedValidationRecord {
  id: string;
  projectId?: string | null;
  sourceIdeaId: string | null;
  status: ValidationStatus;
  revision: number;
  input: ProjectValidatorInput;
  draftInput?: ProjectValidatorInput | null;
  resolvedFixes?: string[];
  report: ProjectValidationReport;
  revisions: ValidationRevisionEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ImportableDiscoveryIdea {
  id: string;
  projectId?: string | null;
  title: string;
  domain: string;
  difficulty: string;
  availableTime: string;
  teamSize: string;
  concept: string;
  problem: string;
  solution: string;
  targetUsers: string[];
  techStack: string[];
  additionalRequirements?: string;
}

export interface RateLimitMeta {
  limit: number;
  remaining: number;
  resetAt: string;
}

export const EMPTY_VALIDATOR_INPUT: ProjectValidatorInput = {
  projectId: null,
  sourceIdeaId: null,
  sourceIdeaTitle: null,
  projectName: "",
  domain: "",
  problemStatement: "",
  proposedSolution: "",
  targetUsers: "",
  teamSize: "",
  developmentTime: "",
  techStack: [],
  teamSkills: [],
  judgingCriteria: "",
};
