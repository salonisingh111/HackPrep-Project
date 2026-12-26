import { downloadBlocksAsPdf, safePdfFilename, type PdfBlock } from "@/lib/pdf/download-pdf";
import type { BlueprintProjectContext, BlueprintSections, DatabaseTable } from "./types";

function mapColumnType(rawType: string): string {
  const lower = rawType.toLowerCase();
  if (lower.includes("uuid")) return "uuid";
  if (lower.includes("int") || lower.includes("qty") || lower.includes("number")) return "integer";
  if (lower.includes("decimal") || lower.includes("numeric") || lower.includes("price")) return "numeric(12,2)";
  if (lower.includes("bool")) return "boolean";
  if (lower.includes("time") || lower.includes("date")) return "timestamptz";
  if (lower.includes("json")) return "jsonb";
  return "text";
}

function safeIdent(raw: string): string {
  const clean = raw.toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/^_+|_+$/g, "");
  return clean || "item";
}

/**
 * Generates explicit PostgreSQL DDL purely for user copy/download.
 * Never executes automatically against any user database.
 */
export function buildPostgresSqlFromTables(tables: DatabaseTable[], projectName: string): string {
  const lines: string[] = [
    `-- Technical Blueprint SQL Schema: ${projectName}`,
    "-- Planning output only: review before running in your database.",
    "",
  ];

  for (const table of tables) {
    const tName = safeIdent(table.name);
    lines.push(`-- ${table.purpose}`);
    lines.push(`CREATE TABLE IF NOT EXISTS public.${tName} (`);
    const colLines = table.fields.map((f) => {
      const colName = safeIdent(f.name);
      const sqlType = mapColumnType(f.type);
      if (f.key === "PK") {
        const def = sqlType === "uuid" ? " PRIMARY KEY DEFAULT gen_random_uuid()" : " PRIMARY KEY";
        return `  ${colName} ${sqlType}${def}`;
      }
      if (f.key === "FK" && f.references) {
        const [refTable, refCol] = f.references.split(".");
        if (refTable && refCol) {
          return `  ${colName} ${sqlType} REFERENCES public.${safeIdent(refTable)} (${safeIdent(refCol)}) ON DELETE CASCADE`;
        }
      }
      return `  ${colName} ${sqlType} NOT NULL`;
    });
    lines.push(colLines.join(",\n"));
    lines.push(");");
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * Directly downloads a clean multi-page PDF containing all 8 Technical Blueprint sections.
 */
export function openBlueprintPrintWindow(
  context: BlueprintProjectContext,
  sections: BlueprintSections,
  revision: number
): boolean {
  const unitLabel = sections.roadmap.unit === "hours" ? "Hour" : "Day";
  const blocks: PdfBlock[] = [
    { type: "title", text: `${context.projectName} — Technical Blueprint` },
    { type: "subtitle", text: `${context.domain} | ${context.difficulty} | ${context.developmentTime} | ${context.teamSize} | Rev ${revision} | AI guidance, not verified fact` },
    { type: "divider" },
    { type: "heading", text: "1. Technology Stack" },
    ...sections.stack.map((s): PdfBlock => ({
      type: "bullet",
      text: `[${s.group}] ${s.name} (${s.required ? "Required" : "Optional"}): ${s.purpose} | Why here: ${s.why_here}`,
    })),
    { type: "heading", text: "2. System Architecture" },
    { type: "text", text: `Nodes: ${sections.architecture.nodes.map((n) => n.label).join(" -> ")}` },
    ...sections.architecture.data_flow_steps.map((st, idx): PdfBlock => ({
      type: "bullet",
      text: `${idx + 1}. ${st}`,
    })),
    { type: "heading", text: "3. Database Design" },
    ...sections.database.tables.map((t): PdfBlock => ({
      type: "bullet",
      text: `${t.name} (${t.purpose}): ${t.fields.map((f) => `${f.name} [${f.type}]`).join(", ")}`,
    })),
    { type: "heading", text: "4. APIs & Integrations" },
    { type: "text", text: sections.apis.summary_note },
    ...sections.apis.items.map((a): PdfBlock => ({
      type: "bullet",
      text: `${a.name} (${a.optional ? "Optional" : "Required"}) | Auth: ${a.verification.authentication.status === "verified" ? (a.verification.authentication.value ?? "Verified") : "Not verified"}`,
    })),
    { type: "heading", text: `5. Development Roadmap (${sections.roadmap.total_time} ${sections.roadmap.unit})` },
    ...sections.roadmap.phases.map((p): PdfBlock => ({
      type: "bullet",
      text: `${p.name} (${unitLabel} ${p.start}-${p.end}): ${p.tasks.map((t) => t.title).join("; ")}`,
    })),
    { type: "heading", text: "6. Team Task Distribution" },
    ...sections.team.members.map((m): PdfBlock => ({
      type: "bullet",
      text: `${m.label} (${m.role}): ${m.task_ids.length} assigned tasks`,
    })),
    { type: "heading", text: "7. Project Structure" },
    ...sections.structure.tree.map((e): PdfBlock => ({
      type: "bullet",
      text: `${e.path} — ${e.purpose}`,
    })),
    { type: "heading", text: "8. Summary" },
    { type: "text", text: `MVP Scope: ${sections.summary.mvp_scope}` },
    { type: "text", text: `Technical Risks: ${sections.summary.technical_risks.join("; ")}` },
  ];

  return downloadBlocksAsPdf(safePdfFilename(`${context.projectName}-blueprint-rev-${revision}`), blocks);
}
