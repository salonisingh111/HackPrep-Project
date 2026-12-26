import { downloadBlocksAsPdf, safePdfFilename, type PdfBlock } from "@/lib/pdf/download-pdf";
import { parseDevelopmentTime } from "./time-scale";
import type { ProjectValidationReport, ProjectValidatorInput } from "./types";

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
 * Directly downloads a clean multi-page PDF of the project validation report.
 */
export function openValidationPrintWindow(
  input: ProjectValidatorInput,
  report: ProjectValidationReport,
  revision: number
): boolean {
  const scale = parseDevelopmentTime(input.developmentTime);
  const blocks: PdfBlock[] = [
    { type: "title", text: `${input.projectName} — Project Validation Report` },
    { type: "subtitle", text: `Domain: ${input.domain} | Team: ${input.teamSize} | Time: ${input.developmentTime} | Revision ${revision} | AI guidance, not verified fact` },
    { type: "divider" },
    { type: "heading", text: `Verdict: ${report.verdict.label}` },
    { type: "text", text: report.verdict.original_idea_assessment },
    { type: "text", text: `Recommended MVP: ${report.verdict.recommended_mvp_summary}` },
    { type: "heading", text: "Readiness Checks" },
    ...report.readiness_checks.map((c): PdfBlock => ({
      type: "bullet",
      text: `${c.name.replace("_", " ")}: ${c.level === null ? "Not assessed" : `Level ${c.level} (${c.label})`} — ${c.reason}`,
    })),
    { type: "heading", text: "Fix Checklist" },
    ...report.fix_items.map((f, idx): PdfBlock => ({
      type: "bullet",
      text: `${idx + 1}. [${f.priority.toUpperCase()}] ${f.title}`,
    })),
    { type: "heading", text: "Feasibility Assessment" },
    ...report.feasibility.map((f): PdfBlock => ({
      type: "bullet",
      text: `${f.factor.replace("_", " ")} (${f.status.replace("_", " ")}): ${f.explanation}`,
    })),
    { type: "heading", text: "Feature Prioritisation" },
    { type: "text", text: `MVP Summary: ${report.features.mvp_summary}` },
    { type: "bullet", text: `Must Have: ${report.features.must_have.map((f) => f.title).join(", ") || "None"}` },
    { type: "bullet", text: `Postpone / Remove: ${report.features.postpone_or_remove.map((f) => f.title).join(", ") || "None"}` },
    { type: "heading", text: "Risks" },
    ...report.risks.map((r): PdfBlock => ({
      type: "bullet",
      text: `${r.title} (${r.likelihood}/${r.impact}) — Mitigation: ${r.mitigation}`,
    })),
    { type: "heading", text: `Build Plan (${scale.label})` },
    ...report.build_plan.map((p): PdfBlock => ({
      type: "bullet",
      text: `${p.phase}: ${p.unit === "hours" ? `Hour ${p.start}-${p.end}` : `Day ${p.start}-${p.end}`}`,
    })),
  ];

  return downloadBlocksAsPdf(safePdfFilename(`${input.projectName}-validation-rev-${revision}`), blocks);
}
