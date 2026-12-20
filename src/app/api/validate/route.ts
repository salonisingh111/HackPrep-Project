import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { generateWithGeminiRotation } from "@/lib/gemini/server";
import { getDbClient, notifySaveStateChange } from "@/lib/notifications/server";
import { computeStructuredRevisionDiff, summarizeRevisionChanges } from "@/lib/project-validator/diff";
import {
  generateProjectValidationReport,
  VALIDATOR_RESPONSE_SCHEMA,
} from "@/lib/project-validator/gemini";
import { checkValidatorRateLimit } from "@/lib/project-validator/rate-limit";
import { validateValidationReportJson, validateValidatorInput } from "@/lib/project-validator/schema";
import {
  deleteValidationRecord,
  loadImportableDiscoveryIdeas,
  loadValidationById,
  loadValidationHistory,
  persistValidationRun,
  updateValidationRecord,
} from "@/lib/project-validator/server";
import type { ProjectValidatorInput, ValidationStatus } from "@/lib/project-validator/types";

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : "Validation failed.";
  const lower = msg.toLowerCase();

  if (lower.includes("not configured")) {
    return { status: 503, message: "AI validation service is not configured on the server." };
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("exhausted")) {
    return {
      status: 429,
      message: "All AI validation keys reached capacity. Wait a minute and click Retry.",
    };
  }
  if (lower.includes("safety") || lower.includes("blocked")) {
    return {
      status: 422,
      message: "The AI response was blocked by safety filters. Rephrase the project description and retry.",
    };
  }
  if (lower.includes("timeout") || lower.includes("aborted") || lower.includes("timed out")) {
    return { status: 504, message: "Validation timed out. Your inputs were kept — click Retry." };
  }
  if (lower.includes("validator_output_failed")) {
    return {
      status: 502,
      message: "AI returned an incomplete or mis-scaled validation report. Your inputs were kept — please Retry.",
    };
  }
  return { status: 500, message: "Unable to validate your project right now. Please Retry." };
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const [historyRes, importableIdeas] = await Promise.all([
    loadValidationHistory(user.id),
    loadImportableDiscoveryIdeas(user.id),
  ]);

  return NextResponse.json({
    data: {
      records: historyRes.records,
      importableIdeas,
      missingTables: historyRes.missingTables ?? [],
    },
    error: historyRes.error,
  });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { data: null, error: "Your session expired. Sign in again to validate." },
      { status: 401 }
    );
  }

  const limit = checkValidatorRateLimit(user.id);
  if (!limit.isAllowed) {
    const resetTime = new Date(limit.meta.resetAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    return NextResponse.json(
      {
        data: { rateLimit: limit.meta },
        error: `Validation limit reached (${limit.meta.limit} per minute). Resets at ${resetTime} (${limit.retryAfterSec}s).`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON request body." }, { status: 400 });
  }

  const obj = (body ?? {}) as Record<string, unknown>;
  const existingValidationId =
    typeof obj.existingValidationId === "string" && obj.existingValidationId.trim()
      ? obj.existingValidationId.trim()
      : null;

  const validatedInput = validateValidatorInput(body);
  if (validatedInput.error !== null) {
    return NextResponse.json({ data: null, error: validatedInput.error }, { status: 400 });
  }

  let previousReport = null;
  if (existingValidationId) {
    const existing = await loadValidationById(user.id, existingValidationId);
    previousReport = existing.record?.report ?? null;
  } else if (obj.previousReport) {
    const prevCheck = validateValidationReportJson(
      obj.previousReport,
      validatedInput.input.teamSkills,
      {
        developmentTime: validatedInput.input.developmentTime,
        judgingCriteria: validatedInput.input.judgingCriteria,
      }
    );
    previousReport = prevCheck.report;
  }

  try {
    const { report } = await generateProjectValidationReport(
      validatedInput.input,
      async (prompt) => {
        const res = await generateWithGeminiRotation(
          {
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: VALIDATOR_RESPONSE_SCHEMA,
              temperature: 0.35,
              maxOutputTokens: 8192,
            },
          },
          Date.now() + 28_000
        );
        return res.text ?? "";
      }
    );

    const diff = previousReport ? computeStructuredRevisionDiff(previousReport, report) : null;
    const changesSummary = previousReport ? summarizeRevisionChanges(previousReport, report) : [];

    const saved = await persistValidationRun({
      userId: user.id,
      userEmail: user.email,
      userName: user.fullName,
      existingValidationId,
      input: validatedInput.input,
      report,
      status: "validated",
      changesSummary,
    });

    const refreshed = saved.id ? await loadValidationById(user.id, saved.id) : null;
    const responseInput = refreshed?.record?.input ?? {
      ...validatedInput.input,
      projectId: saved.projectId ?? validatedInput.input.projectId ?? null,
    };

    return NextResponse.json({
      data: {
        validationId: saved.id,
        projectId: saved.projectId,
        revision: saved.revision,
        status: refreshed?.record?.status ?? "validated",
        input: responseInput,
        report,
        revisions: refreshed?.record?.revisions ?? [],
        createdAt: saved.createdAt,
        updatedAt: saved.updatedAt,
        diff,
        rateLimit: limit.meta,
        dbWarning: saved.dbWarning,
      },
      error: null,
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    return NextResponse.json({ data: { rateLimit: limit.meta }, error: mapped.message }, { status: mapped.status });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  let body: {
    validationId?: string;
    status?: ValidationStatus;
    projectName?: string;
    draftInput?: ProjectValidatorInput | null;
    resolvedFixes?: string[];
    notifySave?: boolean;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.validationId) {
    return NextResponse.json({ data: null, error: "Missing validationId." }, { status: 400 });
  }

  if (body.status && !["draft", "validated", "saved"].includes(body.status)) {
    return NextResponse.json({ data: null, error: "Invalid status value." }, { status: 400 });
  }

  if (body.projectName !== undefined && body.projectName.trim().length < 2) {
    return NextResponse.json({ data: null, error: "Project name must be at least 2 characters." }, { status: 400 });
  }

  const res = await updateValidationRecord(user.id, body.validationId, {
    status: body.status,
    projectName: body.projectName,
    draftInput: body.draftInput,
    resolvedFixes: Array.isArray(body.resolvedFixes) ? body.resolvedFixes : undefined,
  });

  if (!res.updated) {
    return NextResponse.json({ data: null, error: res.error ?? "Update failed." }, { status: 500 });
  }

  if (body.status === "saved" && body.notifySave !== false) {
    const client = getDbClient();
    if (client) {
      await notifySaveStateChange({
        client,
        user,
        action: "saved",
        itemType: "Validation Report",
        itemTitle: res.projectName ?? body.projectName ?? "Validation Report",
        href: `/project-builder/validator/${encodeURIComponent(body.validationId)}`,
        entityType: "project_validation",
        entityId: body.validationId,
      });
    }
  }

  return NextResponse.json({ data: { updated: true, updatedAt: res.updatedAt }, error: null });
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ data: null, error: "Validation id is required." }, { status: 400 });
  }

  const res = await deleteValidationRecord(user.id, id);
  if (!res.deleted) {
    return NextResponse.json({ data: null, error: res.error ?? "Delete failed." }, { status: 500 });
  }

  const client = getDbClient();
  if (client) {
    await notifySaveStateChange({
      client,
      user,
      action: "unsaved",
      itemType: "Validation Report",
      itemTitle: res.deletedTitle ?? "Validation Report",
      href: "/project-builder/validator",
      entityType: "project_validation",
      entityId: id,
    });
  }
  return NextResponse.json({ data: { deleted: true }, error: null });
}
