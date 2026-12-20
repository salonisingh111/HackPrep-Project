export type BlueprintStatus = "draft" | "saved" | "approved";
export type BlueprintSectionStatus = "not_reviewed" | "reviewed" | "edited";

export type BlueprintSectionKey =
  | "stack"
  | "architecture"
  | "database"
  | "apis"
  | "roadmap"
  | "team"
  | "structure"
  | "summary";

export const BLUEPRINT_SECTION_KEYS: readonly BlueprintSectionKey[] = [
  "stack",
  "architecture",
  "database",
  "apis",
  "roadmap",
  "team",
  "structure",
  "summary",
] as const;

export const BLUEPRINT_REQUIRED_REVIEW_KEYS: readonly BlueprintSectionKey[] = [
  "stack",
  "architecture",
  "database",
  "apis",
  "roadmap",
  "team",
  "structure",
] as const;

export type StackGroupKey =
  | "frontend"
  | "backend"
  | "database"
  | "apis_services"
  | "authentication"
  | "hosting";

export interface BlueprintProjectContext {
  projectId?: string | null;
  sourceValidationId: string | null;
  sourceValidationRevision: number | null;
  sourceIdeaId: string | null;
  projectName: string;
  domain: string;
  problemStatement: string;
  proposedSolution: string;
  targetUsers: string;
  mainFeatures: string[];
  difficulty: string;
  developmentTime: string;
  teamSize: string;
  preferredTechnologies: string[];
  teamSkills: string[];
  mvpScope: string;
  feasibilityNotes: string[];
  risks: string[];
  userSuppliedApiLinks: string[];
}

export interface StackRecommendationItem {
  group: StackGroupKey;
  name: string;
  required: boolean;
  purpose: string;
  why_here: string;
  alternative: string | null;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  kind: "ui" | "frontend" | "backend" | "database" | "external";
  optional: boolean;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label: string;
  optional: boolean;
}

export interface DatabaseField {
  name: string;
  type: string;
  key: "PK" | "FK" | null;
  references: string | null;
}

export interface DatabaseTable {
  name: string;
  purpose: string;
  fields: DatabaseField[];
}

export interface DatabaseRelationship {
  from_table: string;
  to_table: string;
  type: string;
}

export type VerificationStatus = "verified" | "unverified";

export interface VerifiedField {
  status: VerificationStatus;
  value: string | null;
}

export interface ApiServiceItem {
  id: string;
  name: string;
  purpose: string;
  why_needed: string;
  optional: boolean;
  limitations_note: string;
  verification: {
    documentation_url: VerifiedField;
    pricing: VerifiedField;
    free_limits: VerifiedField;
    authentication: VerifiedField;
  };
}

export interface RoadmapTaskItem {
  id: string;
  title: string;
  assignee_role: string;
}

export interface RoadmapPhaseItem {
  name: string;
  tasks: RoadmapTaskItem[];
  depends_on: string[];
  start: number;
  end: number;
  expected_outcome: string;
}

export interface TeamMemberPlan {
  label: string;
  role: string;
  task_ids: string[];
}

export interface ProjectTreeEntry {
  path: string;
  purpose: string;
}

export interface BlueprintSections {
  stack: StackRecommendationItem[];
  architecture: {
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
    data_flow_steps: string[];
  };
  database: {
    tables: DatabaseTable[];
    relationships: DatabaseRelationship[];
    notes: string[];
  };
  apis: {
    required: boolean;
    summary_note: string;
    items: ApiServiceItem[];
  };
  roadmap: {
    total_time: number;
    unit: "hours" | "days";
    parallel_note: string;
    phases: RoadmapPhaseItem[];
  };
  team: {
    skills_provided: boolean;
    suggestions_note: string;
    members: TeamMemberPlan[];
  };
  structure: {
    complexity_label: string;
    tree: ProjectTreeEntry[];
  };
  summary: {
    stack_line: string;
    architecture_line: string;
    database_line: string;
    apis_line: string;
    phases_line: string;
    team_line: string;
    technical_risks: string[];
    mvp_scope: string;
  };
}

export type BlueprintSectionStatusMap = Record<BlueprintSectionKey, BlueprintSectionStatus>;

export interface BlueprintRevisionEntry {
  id: string;
  revision: number;
  sections: BlueprintSections;
  projectContext: BlueprintProjectContext;
  createdAt: string;
}

export interface SavedBlueprintRecord {
  id: string;
  sourceValidationId: string | null;
  sourceIdeaId: string | null;
  projectContext: BlueprintProjectContext;
  sections: BlueprintSections;
  sectionStatus: BlueprintSectionStatusMap;
  outdatedSections?: BlueprintSectionKey[];
  status: BlueprintStatus;
  revision: number;
  approvedRevision: number | null;
  linkedProjectId: string | null;
  linkedWorkspaceId: string | null;
  approvedAt: string | null;
  revisions: BlueprintRevisionEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ImportableValidationSummary {
  id: string;
  projectId?: string | null;
  revision: number;
  projectName: string;
  domain: string;
  verdictLabel: string;
  teamSize: string;
  developmentTime: string;
  updatedAt: string;
}

export const EMPTY_BLUEPRINT_CONTEXT: BlueprintProjectContext = {
  projectId: null,
  sourceValidationId: null,
  sourceValidationRevision: null,
  sourceIdeaId: null,
  projectName: "",
  domain: "",
  problemStatement: "",
  proposedSolution: "",
  targetUsers: "",
  mainFeatures: [],
  difficulty: "Intermediate",
  developmentTime: "2 Weeks",
  teamSize: "2 Members",
  preferredTechnologies: [],
  teamSkills: [],
  mvpScope: "",
  feasibilityNotes: [],
  risks: [],
  userSuppliedApiLinks: [],
};

export const INITIAL_SECTION_STATUS: BlueprintSectionStatusMap = {
  stack: "not_reviewed",
  architecture: "not_reviewed",
  database: "not_reviewed",
  apis: "not_reviewed",
  roadmap: "not_reviewed",
  team: "not_reviewed",
  structure: "not_reviewed",
  summary: "not_reviewed",
};
