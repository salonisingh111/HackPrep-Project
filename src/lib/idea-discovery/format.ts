import type { DiscoveryIdea } from "./types";

export function formatDiscoveryIdeaAsText(idea: DiscoveryIdea, domainLabel?: string): string {
  const domain = idea.domain || domainLabel || "General";
  return [
    `# ${idea.title}`,
    `Domain: ${domain} | Difficulty: ${idea.difficulty} | Est. Time: ${idea.estimatedTime}`,
    "",
    `Overview: ${idea.concept}`,
    "",
    `Problem Statement:`,
    idea.problem,
    "",
    `Proposed Solution:`,
    idea.solution,
    "",
    `Target Users: ${idea.targetUsers.join(", ")}`,
    `Estimated Scope: ${idea.scope}`,
    `Unique Value: ${idea.uniqueValue}`,
    `MVP Recommendation: ${idea.mvpRecommendation}`,
    `Feasibility: ${idea.feasibilitySummary}`,
    "",
    `Core Features:`,
    ...idea.keyFeatures.map((f) => `- ${f}`),
    ...(idea.optionalFeatures.length > 0
      ? ["", "Optional Features:", ...idea.optionalFeatures.map((f) => `- ${f}`)]
      : []),
    "",
    `Suggested Tech Stack: ${idea.techStack.join(", ")}`,
    `Required Skills: ${idea.requiredSkills.join(", ")}`,
    "",
    `Technical Challenges:`,
    ...idea.technicalChallenges.map((c) => `- ${c}`),
    "",
    `Why It Fits: ${idea.relevanceReason}`,
  ].join("\n");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function exportDiscoveryIdeaAsPdf(idea: DiscoveryIdea, domainLabel?: string): boolean {
  if (typeof window === "undefined") return false;
  const domain = idea.domain || domainLabel || "Project Idea";
  const listItems = (items: readonly string[]) =>
    items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(idea.title)} — HackPrep Idea Brief</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; color: #101828; margin: 36px; line-height: 1.55; }
    .badge-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
    .badge { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: #F2F4F7; color: #101828; border: 1px solid #EAECF0; font-weight: 600; }
    h1 { font-size: 24px; margin: 0 0 8px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: #DC6D04; margin: 20px 0 6px; border-bottom: 1px solid #EAECF0; padding-bottom: 4px; }
    p, li { font-size: 13px; color: #344054; margin: 4px 0; }
    ul { margin: 6px 0 0 18px; padding: 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .box { background: #F9FAFB; border: 1px solid #EAECF0; border-radius: 10px; padding: 12px; margin-top: 10px; }
    .footer { margin-top: 28px; font-size: 11px; color: #667085; border-top: 1px solid #EAECF0; padding-top: 10px; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <div class="badge-row">
    <span class="badge">${escapeHtml(domain)}</span>
    <span class="badge">${escapeHtml(idea.difficulty)}</span>
    <span class="badge">${escapeHtml(idea.estimatedTime)}</span>
  </div>
  <h1>${escapeHtml(idea.title)}</h1>
  <p><strong>Overview:</strong> ${escapeHtml(idea.concept)}</p>

  <h2>Problem Statement</h2>
  <p>${escapeHtml(idea.problem)}</p>

  <h2>Proposed Solution</h2>
  <p>${escapeHtml(idea.solution)}</p>

  <div class="grid">
    <div class="box">
      <h2>Estimated Scope</h2>
      <p>${escapeHtml(idea.scope)}</p>
    </div>
    <div class="box">
      <h2>Unique Value</h2>
      <p>${escapeHtml(idea.uniqueValue)}</p>
    </div>
  </div>

  <div class="grid">
    <div>
      <h2>Core Features</h2>
      <ul>${listItems(idea.keyFeatures)}</ul>
    </div>
    <div>
      <h2>Required Skills &amp; Stack</h2>
      <p><strong>Stack:</strong> ${escapeHtml(idea.techStack.join(", "))}</p>
      <p><strong>Skills:</strong> ${escapeHtml(idea.requiredSkills.join(", "))}</p>
    </div>
  </div>

  <h2>MVP Recommendation &amp; Feasibility</h2>
  <p><strong>MVP:</strong> ${escapeHtml(idea.mvpRecommendation)}</p>
  <p><strong>Feasibility:</strong> ${escapeHtml(idea.feasibilitySummary)}</p>

  <h2>Technical Challenges</h2>
  <ul>${listItems(idea.technicalChallenges)}</ul>

  <div class="box">
    <h2>Why This Fits Your Brief</h2>
    <p>${escapeHtml(idea.relevanceReason)}</p>
  </div>

  <p class="footer">Generated via HackPrep Idea Discovery. AI-generated suggestions, not verified facts.</p>
  <script>window.addEventListener("load", () => { setTimeout(() => window.print(), 150); });</script>
</body>
</html>`;

  const printWindow = window.open("", "_blank", "width=900,height=720");
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.opener = null;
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
