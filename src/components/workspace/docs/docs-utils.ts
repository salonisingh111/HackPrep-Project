export interface DecisionEntry {
  id: string;
  decision: string;
  reason: string;
  date: string;
  author: string;
}

export function parseDecisionEntries(content: string): DecisionEntry[] {
  try {
    const trimmed = content.trim();
    if (!trimmed.startsWith("[")) return [];
    const parsed = JSON.parse(trimmed) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
      .map((x, idx) => ({
        id: String(x.id ?? `dec-${idx}`),
        decision: String(x.decision ?? ""),
        reason: String(x.reason ?? ""),
        date: String(x.date ?? ""),
        author: String(x.author ?? ""),
      }));
  } catch {
    return [];
  }
}

export function serializeDecisionEntries(entries: DecisionEntry[]): string {
  return JSON.stringify(entries, null, 2);
}

export function decisionEntriesToMarkdown(title: string, entries: DecisionEntry[]): string {
  if (entries.length === 0) return `# ${title}\n\nNo decisions recorded yet.`;
  const rows = entries.map(
    (e) => `| ${e.date} | ${e.decision.replace(/\|/g, "\\|")} | ${e.reason.replace(/\|/g, "\\|")} | ${e.author} |`
  );
  return `# ${title}\n\n| Date | Decision | Reason | Author |\n|---|---|---|---|\n${rows.join("\n")}`;
}

export type MarkdownAction = "heading" | "bold" | "list" | "link" | "code" | "table";

export function insertMarkdownSyntax(
  textarea: HTMLTextAreaElement,
  action: MarkdownAction
): { nextValue: string; cursorPos: number } {
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? start;
  const val = textarea.value;
  const selected = val.slice(start, end) || "text";

  const snippets: Record<MarkdownAction, string> = {
    heading: `\n## ${selected}\n`,
    bold: `**${selected}**`,
    list: `\n- ${selected}\n- Next item`,
    link: `[${selected}](https://example.com)`,
    code: `\n\`\`\`ts\n${selected}\n\`\`\`\n`,
    table: `\n| Column 1 | Column 2 |\n|---|---|\n| Value A | Value B |\n`,
  };
  const snippet = snippets[action];
  const nextValue = val.slice(0, start) + snippet + val.slice(end);
  return { nextValue, cursorPos: start + snippet.length };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Lightweight, safe Markdown-to-HTML renderer for preview and PDF print export. */
export function renderMarkdownHtml(markdown: string): string {
  const lines = escapeHtml(markdown).split(/\r?\n/);
  const out: string[] = [];
  let inCode = false;
  let inList = false;

  const closeList = () => {
    if (inList) { out.push("</ul>"); inList = false; }
  };

  for (const raw of lines) {
    if (raw.startsWith("```")) {
      closeList();
      if (!inCode) { out.push('<pre class="md-pre"><code>'); inCode = true; }
      else { out.push("</code></pre>"); inCode = false; }
      continue;
    }
    if (inCode) { out.push(`${raw}\n`); continue; }
    if (raw.startsWith("### ")) { closeList(); out.push(`<h3>${inlineFormat(raw.slice(4))}</h3>`); continue; }
    if (raw.startsWith("## ")) { closeList(); out.push(`<h2>${inlineFormat(raw.slice(3))}</h2>`); continue; }
    if (raw.startsWith("# ")) { closeList(); out.push(`<h1>${inlineFormat(raw.slice(2))}</h1>`); continue; }
    if (raw.startsWith("- ") || raw.startsWith("* ")) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inlineFormat(raw.slice(2))}</li>`);
      continue;
    }
    closeList();
    if (!raw.trim()) out.push("<br/>");
    else out.push(`<p>${inlineFormat(raw)}</p>`);
  }
  closeList();
  if (inCode) out.push("</code></pre>");
  return out.join("");
}

function inlineFormat(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}

export function exportDocumentAsPdf(title: string, markdown: string): void {
  if (typeof window === "undefined") return;
  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title>
  <style>body{font-family:Inter,system-ui,sans-serif;padding:32px;color:#172b22;line-height:1.6}h1{font-size:22px;margin:0 0 12px}h2{font-size:17px;margin:18px 0 8px}h3{font-size:14px;margin:14px 0 6px}pre{background:#f4f7f4;padding:12px;border-radius:8px;overflow:auto}code{font-family:monospace;font-size:12px}ul{padding-left:20px}</style>
  </head><body>${renderMarkdownHtml(markdown)}</body></html>`;

  const w = window.open("", "_blank", "width=840,height=720");
  if (w) {
    w.opener = null;
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 200);
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => iframe.remove(), 1000);
  };
}
