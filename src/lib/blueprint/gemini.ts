import { Type, type Schema } from "@google/genai";
import { parseDevelopmentTime } from "@/lib/project-validator/time-scale";
import {
  deriveBlueprintSummary,
  parseTeamCount,
  validateBlueprintSections,
} from "./schema";
import type {
  BlueprintProjectContext,
  BlueprintSectionKey,
  BlueprintSections,
} from "./types";

const STACK_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      group: {
        type: Type.STRING,
        enum: ["frontend", "backend", "database", "apis_services", "authentication", "hosting"],
      },
      name: { type: Type.STRING },
      required: { type: Type.BOOLEAN },
      purpose: { type: Type.STRING },
      why_here: { type: Type.STRING },
      alternative: { type: Type.STRING, nullable: true },
    },
    required: ["group", "name", "required", "purpose", "why_here", "alternative"],
  },
};

const ARCHITECTURE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          sublabel: { type: Type.STRING },
          kind: { type: Type.STRING, enum: ["ui", "frontend", "backend", "database", "external"] },
          optional: { type: Type.BOOLEAN },
        },
        required: ["id", "label", "sublabel", "kind", "optional"],
      },
    },
    edges: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          from: { type: Type.STRING },
          to: { type: Type.STRING },
          label: { type: Type.STRING },
          optional: { type: Type.BOOLEAN },
        },
        required: ["from", "to", "label", "optional"],
      },
    },
    data_flow_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["nodes", "edges", "data_flow_steps"],
};

const DATABASE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    tables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          purpose: { type: Type.STRING },
          fields: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING },
                key: { type: Type.STRING, enum: ["PK", "FK"], nullable: true },
                references: { type: Type.STRING, nullable: true },
              },
              required: ["name", "type", "key", "references"],
            },
          },
        },
        required: ["name", "purpose", "fields"],
      },
    },
    relationships: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          from_table: { type: Type.STRING },
          to_table: { type: Type.STRING },
          type: { type: Type.STRING },
        },
        required: ["from_table", "to_table", "type"],
      },
    },
    notes: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["tables", "relationships", "notes"],
};

const VERIFIED_FIELD_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    status: { type: Type.STRING, enum: ["verified", "unverified"] },
    value: { type: Type.STRING, nullable: true },
  },
  required: ["status", "value"],
};

const APIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    required: { type: Type.BOOLEAN },
    summary_note: { type: Type.STRING },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          purpose: { type: Type.STRING },
          why_needed: { type: Type.STRING },
          optional: { type: Type.BOOLEAN },
          limitations_note: { type: Type.STRING },
          verification: {
            type: Type.OBJECT,
            properties: {
              documentation_url: VERIFIED_FIELD_SCHEMA,
              pricing: VERIFIED_FIELD_SCHEMA,
              free_limits: VERIFIED_FIELD_SCHEMA,
              authentication: VERIFIED_FIELD_SCHEMA,
            },
            required: ["documentation_url", "pricing", "free_limits", "authentication"],
          },
        },
        required: ["id", "name", "purpose", "why_needed", "optional", "limitations_note", "verification"],
      },
    },
  },
  required: ["required", "summary_note", "items"],
};

const ROADMAP_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    total_time: { type: Type.INTEGER },
    unit: { type: Type.STRING, enum: ["hours", "days"] },
    parallel_note: { type: Type.STRING },
    phases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                assignee_role: { type: Type.STRING },
              },
              required: ["id", "title", "assignee_role"],
            },
          },
          depends_on: { type: Type.ARRAY, items: { type: Type.STRING } },
          start: { type: Type.INTEGER },
          end: { type: Type.INTEGER },
          expected_outcome: { type: Type.STRING },
        },
        required: ["name", "tasks", "depends_on", "start", "end", "expected_outcome"],
      },
    },
  },
  required: ["total_time", "unit", "parallel_note", "phases"],
};

const TEAM_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    members: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          role: { type: Type.STRING },
          task_ids: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["label", "role", "task_ids"],
      },
    },
  },
  required: ["members"],
};

const STRUCTURE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    complexity_label: { type: Type.STRING },
    tree: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          path: { type: Type.STRING },
          purpose: { type: Type.STRING },
        },
        required: ["path", "purpose"],
      },
    },
  },
  required: ["complexity_label", "tree"],
};

export const BLUEPRINT_FULL_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    stack: STACK_SCHEMA,
    architecture: ARCHITECTURE_SCHEMA,
    database: DATABASE_SCHEMA,
    apis: APIS_SCHEMA,
    roadmap: ROADMAP_SCHEMA,
    team: TEAM_SCHEMA,
    structure: STRUCTURE_SCHEMA,
  },
  required: ["stack", "architecture", "database", "apis", "roadmap", "team", "structure"],
};

export function getSectionSchema(section: Exclude<BlueprintSectionKey, "summary">): Schema {
  const map: Record<Exclude<BlueprintSectionKey, "summary">, Schema> = {
    stack: { type: Type.OBJECT, properties: { stack: STACK_SCHEMA }, required: ["stack"] },
    architecture: { type: Type.OBJECT, properties: { architecture: ARCHITECTURE_SCHEMA }, required: ["architecture"] },
    database: { type: Type.OBJECT, properties: { database: DATABASE_SCHEMA }, required: ["database"] },
    apis: { type: Type.OBJECT, properties: { apis: APIS_SCHEMA }, required: ["apis"] },
    roadmap: { type: Type.OBJECT, properties: { roadmap: ROADMAP_SCHEMA }, required: ["roadmap"] },
    team: { type: Type.OBJECT, properties: { team: TEAM_SCHEMA }, required: ["team"] },
    structure: { type: Type.OBJECT, properties: { structure: STRUCTURE_SCHEMA }, required: ["structure"] },
  };
  return map[section];
}

export function buildBlueprintContextBlock(ctx: BlueprintProjectContext): string {
  const scale = parseDevelopmentTime(ctx.developmentTime);
  const members = parseTeamCount(ctx.teamSize);
  return [
    `Project Name: ${ctx.projectName}`,
    `Domain: ${ctx.domain} (${ctx.difficulty})`,
    `Problem: ${ctx.problemStatement}`,
    `Solution: ${ctx.proposedSolution}`,
    `Target Users: ${ctx.targetUsers || "Not specified"}`,
    `MVP Scope: ${ctx.mvpScope || ctx.proposedSolution}`,
    `Main Features: ${ctx.mainFeatures.length > 0 ? ctx.mainFeatures.join("; ") : "Derive focused MVP features"}`,
    `Team Size: ${ctx.teamSize} (${members} builder${members === 1 ? "" : "s"})`,
    `Team Skills: ${ctx.teamSkills.length > 0 ? ctx.teamSkills.join(", ") : "None provided (roles are suggestions only)"}`,
    `Development Time: ${ctx.developmentTime} -> use unit='${scale.unit}', total_time=${scale.total}`,
    `Preferred Stack: ${ctx.preferredTechnologies.length > 0 ? ctx.preferredTechnologies.join(", ") : "None specified"}`,
    ctx.feasibilityNotes.length > 0 ? `Validator Feasibility Notes: ${ctx.feasibilityNotes.join("; ")}` : "",
    ctx.risks.length > 0 ? `Validator Risks: ${ctx.risks.join("; ")}` : "",
    ctx.userSuppliedApiLinks.length > 0 ? `User-Supplied API URLs: ${ctx.userSuppliedApiLinks.join(", ")}` : "User-Supplied API URLs: None",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildFullBlueprintPrompt(ctx: BlueprintProjectContext, retryError?: string): string {
  const scale = parseDevelopmentTime(ctx.developmentTime);
  const members = parseTeamCount(ctx.teamSize);
  return [
    "You are a senior principal architect creating an actionable Technical Blueprint for this exact project.",
    "",
    "NON-NEGOTIABLE RULES:",
    "1. PROJECT-SPECIFIC: Derive every stack item, node, DB table, task, and folder directly from this project's inputs. Include concrete project-specific `why_here` reasons referencing team size, time, or domain constraints. Do NOT add unnecessary services.",
    "2. VERIFICATION: For `apis.items`, set every field in `verification` (`documentation_url`, `pricing`, `free_limits`, `authentication`) to status='unverified' and value=null, EXCEPT `documentation_url` may be status='verified' ONLY if its URL was explicitly listed in User-Supplied API URLs. Never invent pricing, quotas, or URLs. If no external API is needed, set apis.required=false and return empty items or optional unverified extras.",
    "3. DATABASE FK INTEGRITY: Every field with key='FK' MUST have references='exact_table.exact_column' matching another table and field you defined.",
    `4. ROADMAP SCALING: Use unit='${scale.unit}' and integers 0 <= start < end <= ${scale.total}. Phases to cover in order: Project setup, Frontend, Backend, Database integration, API integration (ONLY if APIs are used/optional), Testing and debugging, Deployment and final preparation. ${members > 1 ? "Frontend and Backend may overlap in parallel because team > 1." : "Solo team: DO NOT overlap phases (next start >= previous end)."}`,
    "5. TEAM & STRUCTURE: Create `team.members` matching team size and referencing exact `roadmap` task IDs. Match `structure.tree` complexity to project size (no enterprise bloat for small projects).",
    retryError ? `\nPREVIOUS ATTEMPT FAILED VALIDATION — FIX STRICTLY: ${retryError}` : "",
    "",
    "PROJECT CONTEXT:",
    buildBlueprintContextBlock(ctx),
  ]
    .filter(Boolean)
    .join("\n");
}

export type BlueprintModelRunner = (prompt: string, schema: Schema) => Promise<string>;

export async function generateValidatedBlueprint(
  ctx: BlueprintProjectContext,
  runModel: BlueprintModelRunner
): Promise<BlueprintSections> {
  let lastError = "Invalid blueprint format.";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = buildFullBlueprintPrompt(ctx, attempt === 2 ? lastError : undefined);
    const raw = await runModel(prompt, BLUEPRINT_FULL_SCHEMA);

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      lastError = "Model returned malformed JSON.";
      continue;
    }

    const check = validateBlueprintSections(parsed, ctx, { allowUserVerified: false });
    if (check.error === null) {
      return check.sections;
    }
    lastError = check.error;
  }

  throw new Error(`BLUEPRINT_GENERATION_FAILED: ${lastError}`);
}

export async function regenerateValidatedSection(
  ctx: BlueprintProjectContext,
  existing: BlueprintSections,
  sectionKey: Exclude<BlueprintSectionKey, "summary">,
  userNote: string,
  runModel: BlueprintModelRunner
): Promise<BlueprintSections> {
  const schema = getSectionSchema(sectionKey);
  let lastError = "Invalid section output.";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt = [
      `Regenerate ONLY the "${sectionKey}" section for "${ctx.projectName}" so it stays consistent with the other existing sections.`,
      userNote ? `USER INSTRUCTION: ${userNote}` : "",
      "Keep project-specific constraints, verification rules (never invent verified URLs/pricing/limits), and exact FK/task/node ID consistency.",
      attempt === 2 ? `PREVIOUS ERROR TO FIX: ${lastError}` : "",
      "",
      "PROJECT CONTEXT:",
      buildBlueprintContextBlock(ctx),
      "",
      "OTHER EXISTING SECTIONS (FOR CONSISTENCY):",
      JSON.stringify({ ...existing, summary: undefined, [sectionKey]: undefined }).slice(0, 6000),
    ]
      .filter(Boolean)
      .join("\n");

    const raw = await runModel(prompt, schema);
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      lastError = "Model returned malformed JSON for section.";
      continue;
    }

    const partialObj = (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, unknown>;
    const mergedRaw = {
      ...existing,
      [sectionKey]: partialObj[sectionKey] ?? parsed,
    };

    const validated = validateBlueprintSections(mergedRaw, ctx, {
      allowUserVerified: sectionKey !== "apis",
    });
    if (validated.error === null) {
      const core = {
        stack: validated.sections.stack,
        architecture: validated.sections.architecture,
        database: validated.sections.database,
        apis: validated.sections.apis,
        roadmap: validated.sections.roadmap,
        team: validated.sections.team,
        structure: validated.sections.structure,
      };
      return {
        ...core,
        summary: deriveBlueprintSummary(core, ctx),
      };
    }
    lastError = validated.error;
  }

  throw new Error(`BLUEPRINT_SECTION_FAILED: ${lastError}`);
}
