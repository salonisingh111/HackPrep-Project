import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { regenerateValidatedSection } from "@/lib/blueprint/gemini";
import { checkBlueprintRateLimit } from "@/lib/blueprint/rate-limit";
import { loadBlueprintById, updateBlueprintRecord } from "@/lib/blueprint/server";
import type { BlueprintSectionKey } from "@/lib/blueprint/types";
import { generateWithGeminiRotation } from "@/lib/gemini/server";

const ALLOWED_SECTIONS = new Set<Exclude<BlueprintSectionKey, "summary">>([
  "stack",
  "architecture",
  "database",
  "apis",
  "roadmap",
  "team",
  "structure",
]);

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const rl = checkBlueprintRateLimit(user.id);
  if (!rl.isAllowed) {
    return NextResponse.json(
      { data: null, error: `Rate limit reached. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: { blueprintId?: string; sectionKey?: string; note?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const blueprintId = (body.blueprintId ?? "").trim();
  const sectionKey = (body.sectionKey ?? "").trim() as Exclude<BlueprintSectionKey, "summary">;
  const note = (body.note ?? "").trim().slice(0, 400);

  if (!blueprintId || !ALLOWED_SECTIONS.has(sectionKey)) {
    return NextResponse.json({ data: null, error: "Valid blueprintId and sectionKey are required." }, { status: 400 });
  }

  const loaded = await loadBlueprintById(user.id, blueprintId);
  if (!loaded.record) {
    return NextResponse.json({ data: null, error: loaded.errorMessage ?? "Blueprint not found." }, { status: 404 });
  }

  try {
    const updatedSections = await regenerateValidatedSection(
      loaded.record.projectContext,
      loaded.record.sections,
      sectionKey,
      note,
      async (prompt, schema) => {
        const res = await generateWithGeminiRotation(
          {
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: schema,
              temperature: 0.35,
              maxOutputTokens: 4096,
            },
          },
          Date.now() + 26_000
        );
        return res.text ?? "";
      }
    );

    const nextStatuses = {
      ...loaded.record.sectionStatus,
      [sectionKey]: "not_reviewed" as const,
      summary: "not_reviewed" as const,
    };

    const up = await updateBlueprintRecord(user.id, blueprintId, {
      sections: updatedSections,
      sectionStatus: nextStatuses,
      bumpRevision: true,
    });

    if (!up.updated) {
      return NextResponse.json({ data: null, error: up.error ?? "Failed to save regenerated section." }, { status: 500 });
    }

    return NextResponse.json({
      data: {
        sections: updatedSections,
        sectionStatus: nextStatuses,
        revision: up.revision,
        updatedAt: up.updatedAt,
      },
      error: null,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Section regeneration failed.";
    return NextResponse.json(
      { data: null, error: msg.includes("429") ? "AI rate limit reached. Wait briefly and retry." : "Unable to regenerate section right now. Previous section kept." },
      { status: 502 }
    );
  }
}
