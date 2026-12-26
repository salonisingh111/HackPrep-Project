export type PdfBlock =
  | { type: "title"; text: string }
  | { type: "subtitle"; text: string }
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "bullet"; text: string }
  | { type: "divider" };

function sanitizePdfText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "*")
    .replace(/\u2192/g, "->")
    .replace(/\u00B7/g, "|")
    .replace(/\r?\n+/g, " ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfLiteral(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (word.length > maxChars) {
      if (current) {
        lines.push(current);
        current = "";
      }
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) current = candidate;
    else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface DrawLine {
  text: string;
  font: "F1" | "F2";
  size: number;
  x: number;
  leading: number;
  spaceBefore?: number;
  isDivider?: boolean;
  isMuted?: boolean;
}

function layoutBlocks(blocks: PdfBlock[]): string[] {
  const pageWidth = 595;
  const margin = 46;
  const bottomLimit = 56;
  const topY = 792;

  const drawItems: DrawLine[] = [];
  for (const block of blocks) {
    if (block.type === "divider") {
      drawItems.push({ text: "", font: "F1", size: 10, x: margin, leading: 10, spaceBefore: 4, isDivider: true });
    } else if (block.type === "title") {
      for (const l of wrapText(block.text, 52)) {
        drawItems.push({ text: l, font: "F2", size: 17, x: margin, leading: 22 });
      }
    } else if (block.type === "subtitle") {
      for (const l of wrapText(block.text, 88)) {
        drawItems.push({ text: l, font: "F1", size: 9.5, x: margin, leading: 14, isMuted: true });
      }
    } else if (block.type === "heading") {
      const wrapped = wrapText(block.text, 66);
      wrapped.forEach((l, idx) => {
        drawItems.push({ text: l, font: "F2", size: 12, x: margin, leading: 16, spaceBefore: idx === 0 ? 10 : 0 });
      });
    } else if (block.type === "bullet") {
      const wrapped = wrapText(block.text, 80);
      wrapped.forEach((l, idx) => {
        drawItems.push({ text: idx === 0 ? `- ${l}` : `  ${l}`, font: "F1", size: 10, x: margin + 8, leading: 14 });
      });
    } else {
      for (const l of wrapText(block.text, 86)) {
        drawItems.push({ text: l, font: "F1", size: 10, x: margin, leading: 14, spaceBefore: 1 });
      }
    }
  }

  const pages: string[][] = [[]];
  let y = topY;

  for (const item of drawItems) {
    const needed = (item.spaceBefore ?? 0) + item.leading;
    if (y - needed < bottomLimit) {
      pages.push([]);
      y = topY;
    }
    y -= item.spaceBefore ?? 0;
    const cmds = pages[pages.length - 1];
    if (item.isDivider) {
      cmds.push(`0.85 0.88 0.90 RG 0.7 w ${margin} ${y} m ${pageWidth - margin} ${y} l S`);
      y -= item.leading;
      continue;
    }
    const color = item.isMuted ? "0.42 0.45 0.50 rg" : "0.08 0.12 0.10 rg";
    cmds.push(`BT /${item.font} ${item.size} Tf ${color} 1 0 0 1 ${item.x} ${y} Tm (${escapePdfLiteral(item.text)}) Tj ET`);
    y -= item.leading;
  }

  return pages.map((cmds, idx) => {
    const footer = `BT /F1 8.5 Tf 0.45 0.48 0.52 rg 1 0 0 1 ${margin} 28 Tm (HackPrep Export | Page ${idx + 1} of ${pages.length}) Tj ET`;
    return [...cmds, footer].join("\n");
  });
}

export function buildPdfBytes(blocks: PdfBlock[]): Uint8Array {
  const encoder = new TextEncoder();
  const pageStreams = layoutBlocks(blocks);
  const objects: string[] = [];

  // 1: Catalog, 2: Pages, 3: Font Helvetica, 4: Font Helvetica-Bold
  const pageObjNums: number[] = [];
  let nextObj = 5;
  const pageEntries: { pageObj: number; contentObj: number; stream: string }[] = [];
  for (const stream of pageStreams) {
    const pageObj = nextObj++;
    const contentObj = nextObj++;
    pageObjNums.push(pageObj);
    pageEntries.push({ pageObj, contentObj, stream });
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>\nendobj\n`);
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  for (const p of pageEntries) {
    const streamLen = encoder.encode(p.stream).length;
    objects.push(
      `${p.pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${p.contentObj} 0 R >>\nendobj\n`
    );
    objects.push(
      `${p.contentObj} 0 obj\n<< /Length ${streamLen} >>\nstream\n${p.stream}\nendstream\nendobj\n`
    );
  }

  const header = "%PDF-1.4\n";
  const parts: Uint8Array[] = [encoder.encode(header)];
  const offsets: number[] = [0];
  let bytePos = parts[0].length;

  for (const objStr of objects) {
    offsets.push(bytePos);
    const bytes = encoder.encode(objStr);
    parts.push(bytes);
    bytePos += bytes.length;
  }

  const xrefOffset = bytePos;
  const xrefLines = [
    `xref\n0 ${offsets.length}\n`,
    "0000000000 65535 f \n",
    ...offsets.slice(1).map((off) => `${String(off).padStart(10, "0")} 00000 n \n`),
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  ];
  parts.push(encoder.encode(xrefLines.join("")));

  const totalLen = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const p of parts) {
    out.set(p, cursor);
    cursor += p.length;
  }
  return out;
}

export function safePdfFilename(raw: string, fallback = "hackprep-export"): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return `${cleaned || fallback}.pdf`;
}

export function downloadBlocksAsPdf(filename: string, blocks: PdfBlock[]): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    const bytes = buildPdfBytes(blocks);
    const copyBuffer = new Uint8Array(bytes.byteLength);
    copyBuffer.set(bytes);
    const blob = new Blob([copyBuffer.buffer], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.endsWith(".pdf") ? filename : safePdfFilename(filename);
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1500);
    return true;
  } catch {
    return false;
  }
}

export function downloadMarkdownAsPdf(filename: string, title: string, markdown: string): boolean {
  const blocks: PdfBlock[] = [{ type: "title", text: title }, { type: "divider" }];
  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("```")) continue;
    if (line.startsWith("### ")) blocks.push({ type: "heading", text: line.slice(4).replace(/\*\*/g, "") });
    else if (line.startsWith("## ")) blocks.push({ type: "heading", text: line.slice(3).replace(/\*\*/g, "") });
    else if (line.startsWith("# ")) blocks.push({ type: "heading", text: line.slice(2).replace(/\*\*/g, "") });
    else if (line.startsWith("- ") || line.startsWith("* ")) blocks.push({ type: "bullet", text: line.slice(2).replace(/\*\*/g, "") });
    else blocks.push({ type: "text", text: line.replace(/\*\*/g, "") });
  }
  return downloadBlocksAsPdf(filename, blocks);
}
