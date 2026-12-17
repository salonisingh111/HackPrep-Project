import { parseDevelopmentTime } from "./time-scale";
import type { ProjectValidationReport, ProjectValidatorInput } from "./types";

function escHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Formats the complete structured validation report as clean Markdown.
 */
export function buildValidationMarkdown(
  input: ProjectValidatorInput,
  report: ProjectValidationReport,
  revision: number
): string {
  const timeScale = parseDevelopmentTime(input.developmentTime);
  const lines: string[] = [
    `# Project Validation Report: ${input.projectName}`,
    "",
    `> **Disclaimer:** AI guidance, not verified fact. · Revision ${revision}`,
    "",
    "## Project Brief",
    `- **Domain:** ${input.domain || "Not provided"}`,
    `- **Team Size:** ${input.teamSize || "Not provided"}`,
    `- **Development Time:** ${input.developmentTime || "Not provided"}`,
    `- **Target Users:** ${input.targetUsers || "Not provided"}`,
    `- **Preferred Stack:** ${input.techStack.length > 0 ? input.techStack.join(", ") : "Not provided"}`,
    `- **Team Skills:** ${input.teamSkills.length > 0 ? input.teamSkills.join(", ") : "Not provided"}`,
    "",
    "## Verdict",
    `**${report.verdict.label}**`,
    "",
    report.verdict.original_idea_assessment,
    "",
    `- **Recommended MVP:** ${report.verdict.recommended_mvp_summary}`,
    `- **What works:** ${report.verdict.what_works.join("; ")}`,
    `- **Fix first:** ${report.verdict.fix_first.join("; ")}`,
    `- **Build first:** ${report.verdict.build_first.join("; ")}`,
    `- **Avoid:** ${report.verdict.avoid.join("; ")}`,
    "",
    "## Readiness Checks (Scale: 1 Blocked, 2 Workable with fixes, 3 Ready)",
    ...report.readiness_checks.map(
      (c) => `- **${c.name.replace("_", " ")}:** ${c.level === null ? "Not assessed" : `Level ${c.level} (${c.label})`} — ${c.reason}`
    ),
    "",
    "## Fix Checklist",
    ...report.fix_items.map(
      (f, idx) => `${idx + 1}. [${f.priority.toUpperCase()}] ${f.title}`
    ),
    "",
    "## 1. Idea Analysis",
    `- **Problem Clarity:** ${report.idea_analysis.problem_clarity}`,
    `- **Target Users:** ${report.idea_analysis.target_users}`,
    `- **Solution Fit:** ${report.idea_analysis.solution_fit}`,
    "",
    "## 2. Feasibility Assessment",
    ...report.feasibility.map(
      (f) => `- **${f.factor.replace("_", " ")} (${f.status.replace("_", " ")}):** ${f.explanation}`
    ),
    "",
    "## 3. Feature Prioritisation",
    `- **MVP Summary:** ${report.features.mvp_summary}`,
    `- **Must Have:** ${report.features.must_have.map((f) => `${f.title} (${f.effort})`).join(", ") || "None"}`,
    `- **Optional:** ${report.features.optional.map((f) => `${f.title} (${f.effort})`).join(", ") || "None"}`,
    `- **Postpone / Remove:** ${report.features.postpone_or_remove.map((f) => `${f.title} (${f.effort})`).join(", ") || "None"}`,
    "",
    "## 4. Skill Gap Analysis",
    `- **Required:** ${report.skills.required.join(", ") || "None"}`,
    `- **Available:** ${report.skills.available.join(", ") || "Not provided"}`,
    `- **Missing:** ${input.teamSkills.length === 0 ? "Not assessed (add team skills)" : report.skills.missing.join(", ") || "None"}`,
    "",
    "## 5. Risk Analysis",
    ...report.risks.map(
      (r) => `- **${r.title}** (${r.category} | Likelihood: ${r.likelihood}, Impact: ${r.impact}) — Mitigation: ${r.mitigation}`
    ),
    "",
    "## 6. Recommendations & Next Steps",
    ...report.recommendations.next_steps.map((s, idx) => `${idx + 1}. ${s}`),
  ];

  if (report.judging_criteria_check.length > 0) {
    lines.push(
      "",
      "## Judging Criteria Check",
      ...report.judging_criteria_check.map(
        (j) => `- **${j.criterion}** [${j.status.replace("_", " ")}]: ${j.reason}`
      )
    );
  }

  lines.push(
    "",
    `## Build Plan (${timeScale.label})`,
    ...report.build_plan.map(
      (p) => `- **${p.phase}:** ${p.unit === "hours" ? `Hour ${p.start}–${p.end}` : `Day ${p.start}–${p.end}`}`
    )
  );

  return lines.join("\n");
}

/**
 * Formats a concise verdict + critical fixes shareable summary.
 */
export function buildValidationShortSummary(
  input: ProjectValidatorInput,
  report: ProjectValidationReport
): string {
  const criticalFixes = report.fix_items
    .filter((f) => f.priority === "critical")
    .slice(0, 3)
    .map((f) => `- ${f.title}`);

  return [
    `${input.projectName} (${input.domain} · ${input.teamSize} · ${input.developmentTime})`,
    `Verdict: ${report.verdict.label}`,
    report.verdict.original_idea_assessment,
    "",
    `Recommended MVP: ${report.verdict.recommended_mvp_summary}`,
    criticalFixes.length > 0 ? `\nFix first:\n${criticalFixes.join("\n")}` : "",
    "",
    "AI guidance, not verified fact.",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Opens a clean print-ready PDF dialog for the validation report.
 */
export function openValidationPrintWindow(
  input: ProjectValidatorInput,
  report: ProjectValidationReport,
  revision: number
): boolean {
  if (typeof window === "undefined") return false;
  const win = window.open("", "_blank", "noopener,noreferrer,width=920,height=780");
  if (!win) return false;

  const scale = parseDevelopmentTime(input.developmentTime);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escHtml(input.projectName)} — Project Validation Report</title>
<style>
  body { font-family: Inter, system-ui, sans-serif; color: #101828; margin: 36px; line-height: 1.5; font-size: 13px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 15px; margin: 22px 0 8px; padding-bottom: 4px; border-bottom: 1px solid #EAECF0; }
  .meta { color: #667085; font-size: 12px; margin-bottom: 16px; }
  .disclaimer { display: inline-block; padding: 3px 8px; border-radius: 999px; background: #F2F4F7; font-size: 11px; color: #475467; }
  .box { border: 1px solid #EAECF0; border-radius: 10px; padding: 14px; background: #F9FAFB; margin: 12px 0; }
  ul, ol { margin: 6px 0; padding-left: 18px; }
  li { margin: 4px 0; }
  @media print { body { margin: 20px; } }
</style>
</head>
<body>
  <h1>${escHtml(input.projectName)}</h1>
  <div class="meta">Domain: ${escHtml(input.domain)} · Team: ${escHtml(input.teamSize)} · Time: ${escHtml(input.developmentTime)} · Revision ${revision}</div>
  <span class="disclaimer">AI guidance, not verified fact</span>
  <div class="box">
    <strong>Verdict: ${escHtml(report.verdict.label)}</strong>
    <p>${escHtml(report.verdict.original_idea_assessment)}</p>
    <p><strong>Recommended MVP:</strong> ${escHtml(report.verdict.recommended_mvp_summary)}</p>
  </div>
  <h2>Readiness Checks</h2>
  <ul>${report.readiness_checks.map((c) => `<li><strong>${escHtml(c.name.replace("_", " "))}</strong>: ${c.level === null ? "Not assessed" : `Level ${c.level} (${escHtml(c.label)})`} — ${escHtml(c.reason)}</li>`).join("")}</ul>
  <h2>Fix Checklist</h2>
  <ol>${report.fix_items.map((f) => `<li>[${escHtml(f.priority)}] ${escHtml(f.title)}</li>`).join("")}</ol>
  <h2>Risks</h2>
  <ul>${report.risks.map((r) => `<li><strong>${escHtml(r.title)}</strong> (Likelihood: ${escHtml(r.likelihood)}, Impact: ${escHtml(r.impact)}) — ${escHtml(r.mitigation)}</li>`).join("")}</ul>
  <h2>Build Plan (${escHtml(scale.label)})</h2>
  <ul>${report.build_plan.map((p) => `<li><strong>${escHtml(p.phase)}</strong>: ${p.unit === "hours" ? `Hour ${p.start}–${p.end}` : `Day ${p.start}–${p.end}`}</li>`).join("")}</ul>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
