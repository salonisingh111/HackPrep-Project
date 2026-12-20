import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/authenticated";
import { getDbClient, notifySaveStateChange } from "@/lib/notifications/server";
import {
  deleteBlueprintRecord,
  loadBlueprintById,
  loadBlueprintsForUser,
  loadImportableValidations,
  updateBlueprintRecord,
} from "@/lib/blueprint/server";
import type {
  BlueprintProjectContext,
  BlueprintSectionStatusMap,
  BlueprintSections,
  BlueprintStatus,
} from "@/lib/blueprint/types";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  if (req.nextUrl.searchParams.get("probe") === "1") {
    return NextResponse.json({ data: { ok: true }, error: null });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (id) {
    const one = await loadBlueprintById(user.id, id);
    if (!one.record) {
      return NextResponse.json(
        { data: null, error: one.errorMessage ?? "Blueprint not found." },
        { status: one.errorType === "not_found" ? 404 : 500 }
      );
    }
    return NextResponse.json({ data: { blueprint: one.record }, error: null });
  }

  const [listRes, validations] = await Promise.all([
    loadBlueprintsForUser(user.id),
    loadImportableValidations(user.id),
  ]);

  return NextResponse.json({
    data: {
      blueprints: listRes.records,
      validations,
      missingTables: listRes.missingTables,
    },
    error: listRes.error,
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  let body: {
    blueprintId?: string;
    projectContext?: BlueprintProjectContext;
    sections?: BlueprintSections;
    sectionStatus?: BlueprintSectionStatusMap;
    status?: BlueprintStatus;
    bumpRevision?: boolean;
    notifySave?: boolean;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ data: null, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.blueprintId) {
    return NextResponse.json({ data: null, error: "blueprintId is required." }, { status: 400 });
  }

  if (body.status && !["draft", "saved", "approved"].includes(body.status)) {
    return NextResponse.json({ data: null, error: "Invalid blueprint status." }, { status: 400 });
  }

  const res = await updateBlueprintRecord(user.id, body.blueprintId, {
    projectContext: body.projectContext,
    sections: body.sections,
    sectionStatus: body.sectionStatus,
    status: body.status,
    bumpRevision: body.bumpRevision,
  });

  if (!res.updated) {
    return NextResponse.json({ data: null, error: res.error ?? "Update failed." }, { status: 400 });
  }

  const reloaded = await loadBlueprintById(user.id, body.blueprintId);
  if (body.notifySave === true) {
    const client = getDbClient();
    if (client) {
      await notifySaveStateChange({
        client,
        user,
        action: "saved",
        itemType: "Technical Blueprint",
        itemTitle: reloaded.record?.projectContext.projectName ?? body.projectContext?.projectName ?? "Blueprint",
        href: `/project-builder/blueprint/${encodeURIComponent(body.blueprintId)}`,
        entityType: "project_blueprint",
        entityId: body.blueprintId,
      });
    }
  }
  return NextResponse.json({
    data: {
      updated: true,
      revision: res.revision,
      updatedAt: res.updatedAt,
      blueprint: reloaded.record,
    },
    error: null,
  });
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ data: null, error: "Authentication required." }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ data: null, error: "Blueprint id is required." }, { status: 400 });

  const res = await deleteBlueprintRecord(user.id, id);
  if (!res.deleted) {
    return NextResponse.json({ data: null, error: res.error ?? "Delete failed." }, { status: 500 });
  }

  const client = getDbClient();
  if (client) {
    await notifySaveStateChange({
      client,
      user,
      action: "unsaved",
      itemType: "Technical Blueprint",
      itemTitle: res.deletedTitle ?? "Technical Blueprint",
      href: "/project-builder/blueprint",
      entityType: "project_blueprint",
      entityId: id,
    });
  }
  return NextResponse.json({ data: { deleted: true }, error: null });
}
