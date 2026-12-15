import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import {
  GeminiAllKeysRateLimitedError,
  GeminiTransientUnavailableError,
  generateWithGeminiRotation,
  getGeminiConfigStatus,
} from "@/lib/gemini/server";
import {
  generateProjectValidationReport,
  VALIDATOR_RESPONSE_SCHEMA,
} from "@/lib/project-validator/gemini";
import { checkValidatorRateLimit } from "@/lib/project-validator/rate-limit";
import { validateProjectValidatorInput } from "@/lib/project-validator/schema";
import {
  deleteValidationRecord,
  loadValidationById,
  loadValidationHistory,
  persistValidationRun,
  updateValidationStatus,
} from "@/lib/project-validator/server";

const REQUEST_TIMEOUT_MS = 45_000;

async function callGeminiWithTimeout(prompt: string): Promise<string> {
  const deadlineMs = Date.now() + REQUEST_TIMEOUT_MS;
  const response = await generateWithGeminiRotation(
    {
      contents: prompt,
      config: {
        temperature: 0.35,
        responseMimeType: "application/json",
        responseSchema: VALIDATOR_RESPONSE_SCHEMA,
      },
    },
    deadlineMs
  );

  const finishReason = response.candidates?.[0]?.finishReason;
  const blockReason = response.promptFeedback?.blockReason;
  if (finishReason === "SAFETY" || blockReason) {
    throw new Error("GEMINI_SAFETY_BLOCKED");
  }
  if (!response.text) {
    throw new Error("GEMINI_EMPTY_RESPONSE");
  }
  return response.text;
}

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (id) {
    const res = await loadValidationById(user.id, id);
    if (res.errorType === "not_found") {
      return NextResponse.json({ data: null, error: res.errorMessage }, { status: 404 });
    }
    if (res.errorType === "invalid_report" || res.errorType === "db_error" || !res.record) {
      return NextResponse.json({ data: null, error: res.errorMessage ?? "Failed to load report." }, { status: 500 });
    }
    return NextResponse.json({ data: { record: res.record }, error: null }, { status: 200 });
  }

  const history = await loadValidationHistory(user.id);
  return NextResponse.json({ data: history, error: null }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const validation = validateProjectValidatorInput(rawBody);
  if (validation.error !== null) {
    return NextResponse.json({ data: null, error: validation.error }, { status: 400 });
  }

  const rate = checkValidatorRateLimit(user.id);
  if (!rate.isAllowed) {
    return NextResponse.json(
      { data: null, error: `Too many validation requests. Please wait ${rate.retryAfterSec}s before trying again.` },
      { status: 429 }
    );
  }

  const geminiStatus = getGeminiConfigStatus();
  if (!geminiStatus.isConfigured) {
    return NextResponse.json(
      {
        data: null,
        error: "GEMINI_API_KEY is missing in the server environment (.env.local). Configure GEMINI_API_KEY and restart the server.",
      },
      { status: 503 }
    );
  }

  const bodyObj = rawBody as Record<string, unknown>;
  const existingValidationId =
    typeof bodyObj.validationId === "string" && bodyObj.validationId.trim()
      ? bodyObj.validationId.trim()
      : null;

  try {
    const { report } = await generateProjectValidationReport(validation.data, callGeminiWithTimeout);
    const persisted = await persistValidationRun({
      user,
      input: validation.data,
      report,
      existingValidationId,
    });

    return NextResponse.json(
      {
        data: {
          record: persisted.record,
          recordId: persisted.record?.id ?? null,
          isPersisted: persisted.isPersisted,
          missingTables: persisted.missingTables,
          input: validation.data,
          report,
          revision: persisted.record?.revision ?? (existingValidationId ? 2 : 1),
          revisions: persisted.record?.revisions ?? [],
        },
        error: null,
      },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof GeminiTransientUnavailableError) {
      return NextResponse.json(
        { data: null, error: "Gemini AI servers are temporarily experiencing high demand. Please click Retry." },
        { status: 503 }
      );
    }
    if (err instanceof GeminiAllKeysRateLimitedError) {
      return NextResponse.json(
        {
          data: null,
          error: `All configured Gemini API keys reached their limit. Please wait ${err.retryAfterSec}s for refill and retry.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(err.retryAfterSec) },
        }
      );
    }
    const message = err instanceof Error ? err.message : "";
    if (message === "GEMINI_TIMEOUT") {
      return NextResponse.json({ data: null, error: "Gemini API timed out while validating. Please retry." }, { status: 504 });
    }
    if (message === "GEMINI_SAFETY_BLOCKED") {
      return NextResponse.json({ data: null, error: "Validation was blocked by Gemini safety filters. Adjust wording and retry." }, { status: 422 });
    }
    if (message.includes("429") || message.toLowerCase().includes("rate") || message.toLowerCase().includes("quota")) {
      return NextResponse.json({ data: null, error: "Gemini API rate limit reached. Wait a moment and retry." }, { status: 429 });
    }
    if (message.startsWith("VALIDATOR_OUTPUT_FAILED") || message.startsWith("GEMINI_")) {
      return NextResponse.json(
        { data: null, error: "Gemini returned an invalid or incomplete validation format after retry. Please click Retry." },
        { status: 502 }
      );
    }
    return NextResponse.json({ data: null, error: "Unable to validate project right now. Please try again." }, { status: 502 });
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const status = body.status === "saved" || body.status === "validated" || body.status === "draft" ? body.status : null;
  if (!id || !status) {
    return NextResponse.json({ data: null, error: "Validation id and valid status are required." }, { status: 400 });
  }

  const res = await updateValidationStatus(user.id, id, status);
  if (!res.updated) {
    return NextResponse.json({ data: null, error: res.error ?? "Failed to update validation." }, { status: 400 });
  }
  return NextResponse.json({ data: { id, status }, error: null }, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!id) return NextResponse.json({ data: null, error: "Validation id is required." }, { status: 400 });

  const res = await deleteValidationRecord(user.id, id);
  if (!res.deleted) {
    return NextResponse.json({ data: null, error: res.error ?? "Failed to delete validation." }, { status: 400 });
  }
  return NextResponse.json({ data: { deleted: true, id }, error: null }, { status: 200 });
}
