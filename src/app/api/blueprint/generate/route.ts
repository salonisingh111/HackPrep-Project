import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { generateValidatedBlueprint } from "@/lib/blueprint/gemini";
import { checkBlueprintRateLimit } from "@/lib/blueprint/rate-limit";
import { validateBlueprintContext } from "@/lib/blueprint/schema";
import { createBlueprintRecord, updateBlueprintRecord } from "@/lib/blueprint/server";
import { INITIAL_SECTION_STATUS } from "@/lib/blueprint/types";
import { generateWithGeminiRotation } from "@/lib/gemini/server";

function mapAiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : "Blueprint generation failed.";
  const lower = msg.toLowerCase();
  if (lower.includes("not configured")) {
    return { status: 503, message: "Gemini API key is not configured on the server." };
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("exhausted")) {
    return { status: 429, message: "AI capacity reached. Wait a moment and click Retry." };
  }
  if (lower.includes("safety") || lower.includes("blocked")) {
    return { status: 422, message: "Request was blocked by AI safety filters. Adjust wording and retry." };
  }
  if (lower.includes("timeout") || lower.includes("aborted") || lower.includes("timed out")) {
    return { status: 504, message: "Generation timed out. Your project details are kept — click Retry." };
  }
  if (lower.includes("blueprint_generation_failed")) {
    return {
      status: 502,
      message: "We could not get a valid structured response. Your project details are kept — click Retry.",
    };
  }
  return { status: 500, message: "Unable to generate blueprint right now. Your inputs are kept." };
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const rl = checkBlueprintRateLimit(user.id);
  if (!rl.isAllowed) {
    const resetLabel = new Date(rl.resetAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return NextResponse.json(
      {
        data: { resetAt: rl.resetAt },
        error:
          rl.reason === "daily"
            ? `Daily blueprint generation limit reached. Resets at ${resetLabel}.`
            : `Rate limit reached. Try again in ${rl.retryAfterSec}s (at ${resetLabel}).`,
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const existingBlueprintId =
    typeof body.blueprintId === "string" && body.blueprintId.trim() ? body.blueprintId.trim() : null;

  const validated = validateBlueprintContext(body.projectContext ?? body);
  if (validated.error !== null) {
    return NextResponse.json({ data: null, error: validated.error }, { status: 400 });
  }

  try {
    const sections = await generateValidatedBlueprint(validated.context, async (prompt, schema) => {
      const res = await generateWithGeminiRotation(
        {
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.35,
            maxOutputTokens: 8192,
          },
        },
        Date.now() + 34_000
      );
      return res.text ?? "";
    });

    if (existingBlueprintId) {
      const up = await updateBlueprintRecord(user.id, existingBlueprintId, {
        projectContext: validated.context,
        sections,
        sectionStatus: INITIAL_SECTION_STATUS,
        bumpRevision: true,
      });
      if (!up.updated) {
        return NextResponse.json({ data: null, error: up.error ?? "Failed to update blueprint." }, { status: 500 });
      }
      return NextResponse.json({
        data: { blueprintId: existingBlueprintId, revision: up.revision, sections },
        error: null,
      });
    }

    const created = await createBlueprintRecord({
      userId: user.id,
      userEmail: user.email,
      userName: user.fullName,
      context: validated.context,
      sections,
    });
    if (!created.id) {
      return NextResponse.json(
        { data: null, error: created.error ?? "Run migration 0012_technical_blueprint.sql to persist blueprints." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { data: { blueprintId: created.id, revision: 1, sections }, error: null },
      { status: 201 }
    );
  } catch (err) {
    const mapped = mapAiError(err);
    return NextResponse.json({ data: null, error: mapped.message }, { status: mapped.status });
  }
}
