export type ValidationVerdict =
  | "Strong Fit"
  | "Viable with Adjustments"
  | "Over-Scoped for Constraints";

export type RiskLevel = "High" | "Medium" | "Low";

export interface ProjectValidatorInput {
  projectName: string;
  projectDomain: string;
  targetUsers: string;
  problemStatement: string;
  proposedSolution: string;
  teamSize: string;
  developmentTime: string;
  preferredStack: string;
  teamSkills: string;
  judgingCriteria: string;
  sourceIdeaId: string | null;
}

export interface ValidatorSkillGap {
  skill: string;
  whyNeeded: string;
  priority: RiskLevel;
  mitigation: string;
}

export interface ValidatorTechnicalRisk {
  risk: string;
  impact: RiskLevel;
  mitigation: string;
}

export interface ProjectValidationReport {
  verdict: ValidationVerdict;
  verdictSummary: string;
  mustBuildMvp: string[];
  postponeToV2: string[];
  timeAssessment: string;
  teamRoleSplit: string[];
  stackFit: string;
  skillGaps: ValidatorSkillGap[];
  technicalRisks: ValidatorTechnicalRisk[];
  judgingAlignment: string[];
  actionableNextSteps: string[];
}

export interface SavedValidationRecord {
  id: string;
  sourceIdeaId: string | null;
  projectName: string;
  projectDomain: string;
  input: ProjectValidatorInput;
  report: ProjectValidationReport;
  createdAt: string;
}

export interface ImportableDiscoveryIdea {
  id: string;
  sourceLabel: "Saved Idea" | "Recent Discovery";
  projectName: string;
  projectDomain: string;
  targetUsers: string;
  problemStatement: string;
  proposedSolution: string;
  teamSize: string;
  developmentTime: string;
  preferredStack: string;
  createdAt: string;
}

export const EMPTY_VALIDATOR_INPUT: ProjectValidatorInput = {
  projectName: "",
  projectDomain: "",
  targetUsers: "",
  problemStatement: "",
  proposedSolution: "",
  teamSize: "",
  developmentTime: "",
  preferredStack: "",
  teamSkills: "",
  judgingCriteria: "",
  sourceIdeaId: null,
};
