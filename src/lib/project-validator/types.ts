export type ReadinessCheckName =
  | "problem_clarity"
  | "scope_fit"
  | "skill_readiness"
  | "risk_control";

export type ReadinessLevel = 1 | 2 | 3;

export type FeasibilityFactorName =
  | "time"
  | "team_size"
  | "complexity"
  | "resources"
  | "dependencies"
  | "limitations";

export type FeasibilityStatus = "workable" | "tight" | "needs_attention";
export type RiskScale = "low" | "medium" | "high";
export type ValidationStatus = "draft" | "validated" | "saved";

export interface ProjectValidatorInput {
  projectName: string;
  domain: string;
  problemStatement: string;
  proposedSolution: string;
  teamSize: string;
  developmentTime: string;
  targetUsers: string;
  techStack: string[];
  teamSkills: string[];
  judgingCriteria: string;
  sourceIdeaId: string | null;
}

export interface ValidatorReadinessCheck {
  name: ReadinessCheckName;
  level: ReadinessLevel;
  label: string;
  reason: string;
}

export interface ValidatorFeasibilityItem {
  factor: FeasibilityFactorName;
  status: FeasibilityStatus;
  explanation: string;
}

export interface ValidatorRiskItem {
  title: string;
  category: string;
  likelihood: RiskScale;
  impact: RiskScale;
  mitigation: string;
}

export interface ValidatorBuildPhase {
  phase: string;
  start_day: number;
  end_day: number;
}

export interface ProjectValidationReport {
  overview: {
    summary: string;
  };
  verdict: {
    label: string;
    what_works: string;
    fix_first: string;
    build_first: string;
    avoid: string;
  };
  readiness_checks: ValidatorReadinessCheck[];
  idea_analysis: {
    problem_clarity: string;
    target_users: string;
    solution_fit: string;
    strengths: string[];
    weaknesses: string[];
    missing_information: string[];
    improvements: string[];
  };
  feasibility: ValidatorFeasibilityItem[];
  features: {
    must_have: string[];
    optional: string[];
    postpone_or_remove: string[];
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
  build_plan: ValidatorBuildPhase[];
}

export interface ValidationRevisionEntry {
  revision: number;
  createdAt: string;
  changesSummary: string[];
  report: ProjectValidationReport;
}

export interface SavedValidationRecord {
  id: string;
  sourceIdeaId: string | null;
  status: ValidationStatus;
  revision: number;
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  revisions: ValidationRevisionEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ImportableDiscoveryIdea {
  id: string;
  sourceLabel: "Saved Idea" | "Recent Discovery";
  projectName: string;
  domain: string;
  targetUsers: string;
  problemStatement: string;
  proposedSolution: string;
  teamSize: string;
  developmentTime: string;
  techStack: string[];
  createdAt: string;
}

export const EMPTY_VALIDATOR_INPUT: ProjectValidatorInput = {
  projectName: "",
  domain: "",
  problemStatement: "",
  proposedSolution: "",
  teamSize: "",
  developmentTime: "",
  targetUsers: "",
  techStack: [],
  teamSkills: [],
  judgingCriteria: "",
  sourceIdeaId: null,
};
