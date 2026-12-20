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

function esc(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Opens a clean print stylesheet window containing all 8 sections, verification states, and AI notice.
 */
export function openBlueprintPrintWindow(
  context: BlueprintProjectContext,
  sections: BlueprintSections,
  revision: number
): boolean {
  if (typeof window === "undefined") return false;

  const unitLabel = sections.roadmap.unit === "hours" ? "Hour" : "Day";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<title>${esc(context.projectName)} — Technical Blueprint Rev ${revision}</title>
<style>
  body { font-family: Inter, system-ui, sans-serif; color: #101828; margin: 32px; line-height: 1.5; font-size: 13px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 15px; margin: 22px 0 8px; border-bottom: 1px solid #EAECF0; padding-bottom: 4px; }
  .notice { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #FFF7ED; color: #C2410C; border: 1px solid #FED7AA; font-size: 11px; font-weight: 600; }
  .meta { color: #667085; font-size: 12px; margin: 6px 0 12px; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 12px; }
  th, td { border: 1px solid #EAECF0; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #F9FAFB; }
  @media print { body { margin: 16px; } }
</style></head><body>
  <h1>${esc(context.projectName)} — Technical Blueprint</h1>
  <div class="meta">${esc(context.domain)} · ${esc(context.difficulty)} · ${esc(context.developmentTime)} · ${esc(context.teamSize)} · Revision ${revision}</div>
  <span class="notice">AI guidance, not verified fact</span>

  <h2>1. Technology Stack</h2>
  <table><tr><th>Layer</th><th>Choice</th><th>Required</th><th>Why here</th><th>Alternative</th></tr>
  ${sections.stack.map((s) => `<tr><td>${esc(s.group)}</td><td><strong>${esc(s.name)}</strong><br/>${esc(s.purpose)}</td><td>${s.required ? "Required" : "Optional"}</td><td>${esc(s.why_here)}</td><td>${esc(s.alternative ?? "None")}</td></tr>`).join("")}
  </table>

  <h2>2. System Architecture</h2>
  <p>Nodes: ${sections.architecture.nodes.map((n) => esc(n.label)).join(" → ")}</p>
  <ol>${sections.architecture.data_flow_steps.map((st) => `<li>${esc(st)}</li>`).join("")}</ol>

  <h2>3. Database Design</h2>
  ${sections.database.tables.map((t) => `<p><strong>${esc(t.name)}</strong> — ${esc(t.purpose)}: ${t.fields.map((f) => `${esc(f.name)} (${esc(f.type)}${f.key ? ` ${f.key}` : ""})`).join(", ")}</p>`).join("")}

  <h2>4. APIs &amp; Integrations Verification</h2>
  <p>${esc(sections.apis.summary_note)}</p>
  ${sections.apis.items.length > 0 ? `<table><tr><th>Provider</th><th>Docs</th><th>Pricing</th><th>Limits</th><th>Auth</th></tr>${sections.apis.items.map((a) => `<tr><td><strong>${esc(a.name)}</strong> (${a.optional ? "Optional" : "Required"})</td><td>${a.verification.documentation_url.status === "verified" ? esc(a.verification.documentation_url.value ?? "Verified") : "Not verified"}</td><td>${a.verification.pricing.status === "verified" ? esc(a.verification.pricing.value ?? "Verified") : "Not verified"}</td><td>${a.verification.free_limits.status === "verified" ? esc(a.verification.free_limits.value ?? "Verified") : "Not verified"}</td><td>${a.verification.authentication.status === "verified" ? esc(a.verification.authentication.value ?? "Verified") : "Not verified"}</td></tr>`).join("")}</table>` : ""}

  <h2>5. Development Roadmap (${sections.roadmap.total_time} ${sections.roadmap.unit})</h2>
  <table><tr><th>Phase</th><th>Window</th><th>Tasks</th><th>Outcome</th></tr>
  ${sections.roadmap.phases.map((p) => `<tr><td>${esc(p.name)}</td><td>${unitLabel} ${p.start}–${p.end}</td><td>${p.tasks.map((t) => esc(t.title)).join("; ")}</td><td>${esc(p.expected_outcome)}</td></tr>`).join("")}
  </table>

  <h2>6. Team Task Distribution</h2>
  <ul>${sections.team.members.map((m) => `<li><strong>${esc(m.label)}</strong> (${esc(m.role)}): ${m.task_ids.length} assigned tasks</li>`).join("")}</ul>

  <h2>7. Project Structure</h2>
  <ul>${sections.structure.tree.map((e) => `<li><code>${esc(e.path)}</code> — ${esc(e.purpose)}</li>`).join("")}</ul>

  <h2>8. Summary</h2>
  <p><strong>MVP Scope:</strong> ${esc(sections.summary.mvp_scope)}</p>
  <p><strong>Technical Risks:</strong> ${sections.summary.technical_risks.map(esc).join("; ")}</p>
  <script>window.onload = () => { window.print(); };</script>
</body></html>`;

  const win = window.open("", "_blank", "width=980,height=820");
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.opener = null;
    return true;
  }

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => iframe.remove(), 1500);
    }
  };
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
  return true;
}
