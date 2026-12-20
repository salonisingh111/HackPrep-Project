import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient, createContextClient, resolveEnv } from "@supabase/server/core";
import { isMissingSchemaRelation, loadUserSettings } from "@/lib/settings/server";
import type { NotificationSettings } from "@/lib/settings/types";

export type NotificationType =
  | "team_invite"
  | "team_join_request"
  | "team_join_result"
  | "team_member_joined"
  | "team_member_removed"
  | "team"
  | "task_assigned"
  | "task_reassigned"
  | "project_update"
  | "milestone"
  | "hackathon_prep"
  | "hackathon_submission"
  | "system";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  category: string;
  href: string;
  relatedEntityType: string | null;
  relatedEntityId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface CreateNotificationInput {
  recipientUserId: string;
  recipientEmail?: string;
  recipientName?: string;
  actorUserId?: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  dedupeKey?: string;
}

export function getDbClient(): SupabaseClient | null {
  const { data: env, error } = resolveEnv();
  if (error || !env) return null;
  if (process.env.SUPABASE_SECRET_KEY?.trim()) {
    return createAdminClient();
  }
  return createContextClient();
}

export async function ensureUserProfile(
  client: SupabaseClient,
  user: { id: string; email?: string; fullName?: string }
): Promise<boolean> {
  const { error } = await client.from("user_profiles").upsert(
    {
      user_id: user.id,
      email: user.email ?? "",
      full_name: user.fullName || (user.email ? user.email.split("@")[0] : "Builder"),
    },
    { onConflict: "user_id", ignoreDuplicates: true }
  );
  return !error;
}

export function shouldAllowNotificationType(
  type: string,
  prefs: NotificationSettings
): boolean {
  if (!prefs.inApp) return false;
  switch (type) {
    case "team_invite":
      return prefs.teamInvites;
    case "team_join_request":
    case "team_join_result":
      return prefs.teamJoinRequests;
    case "team_member_joined":
      return prefs.teamNewMembers;
    case "team_member_removed":
    case "team":
      return prefs.teamUpdates;
    case "task_assigned":
    case "task_reassigned":
      return prefs.projectTaskAssigned;
    case "task_deadline":
      return prefs.projectTaskDeadlines;
    case "project_update":
    case "workspace":
      return prefs.projectUpdates;
    case "milestone":
      return prefs.projectMilestones;
    case "hackathon_prep":
      return prefs.hackathonPrep;
    case "hackathon_deadline":
      return prefs.hackathonDeadlines;
    case "hackathon_submission":
      return prefs.hackathonSubmissions;
    default:
      return true;
  }
}

export async function loadUserNotifications(userId: string): Promise<{
  notifications: AppNotification[];
  unreadCount: number;
  missingTables: string[];
}> {
  const client = getDbClient();
  if (!client) {
    return { notifications: [], unreadCount: 0, missingTables: ["supabase_env_not_configured"] };
  }

  const [notifRes, settings] = await Promise.all([
    client
      .from("notifications")
      .select("id, user_id, type, title, message, category, href, related_entity_type, related_entity_id, is_read, read_at, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    loadUserSettings(userId),
  ]);

  if (notifRes.error) {
    if (isMissingSchemaRelation(notifRes.error.code, notifRes.error.message)) {
      return { notifications: [], unreadCount: 0, missingTables: ["notifications"] };
    }
    return { notifications: [], unreadCount: 0, missingTables: [] };
  }

  const rows = Array.isArray(notifRes.data) ? (notifRes.data as Record<string, unknown>[]) : [];
  const notifications = rows
    .filter((r) => shouldAllowNotificationType(String(r.type ?? r.category ?? "system"), settings.notifications))
    .map((r): AppNotification => ({
      id: String(r.id),
      userId: String(r.user_id),
      type: String(r.type ?? "system") as NotificationType,
      title: String(r.title ?? ""),
      message: String(r.message ?? ""),
      category: String(r.category ?? "workspace"),
      href: String(r.href ?? "/dashboard"),
      relatedEntityType: r.related_entity_type ? String(r.related_entity_type) : null,
      relatedEntityId: r.related_entity_id ? String(r.related_entity_id) : null,
      isRead: Boolean(r.is_read),
      readAt: r.read_at ? String(r.read_at) : null,
      createdAt: String(r.created_at),
    }));

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  return { notifications, unreadCount, missingTables: [] };
}

export async function createNotificationIfEnabled(
  client: SupabaseClient,
  input: CreateNotificationInput
): Promise<{ created: boolean; reason?: string }> {
  if (input.actorUserId && input.recipientUserId === input.actorUserId) {
    return { created: false, reason: "self_action" };
  }

  const settings = await loadUserSettings(input.recipientUserId);
  if (!shouldAllowNotificationType(input.type, settings.notifications)) {
    return { created: false, reason: "disabled_by_user_preference" };
  }

  await ensureUserProfile(client, {
    id: input.recipientUserId,
    email: input.recipientEmail,
    fullName: input.recipientName,
  });

  const payload = {
    user_id: input.recipientUserId,
    type: input.type,
    title: input.title,
    message: input.message,
    category: input.type,
    href: input.href,
    related_entity_type: input.relatedEntityType ?? null,
    related_entity_id: input.relatedEntityId ?? null,
    dedupe_key: input.dedupeKey ?? null,
    is_read: false,
  };

  if (input.dedupeKey) {
    const { error } = await client
      .from("notifications")
      .upsert(payload, { onConflict: "user_id,dedupe_key", ignoreDuplicates: true });
    return { created: !error, reason: error?.message };
  }

  const { error } = await client.from("notifications").insert(payload);
  return { created: !error, reason: error?.message };
}

/** Records an immediate in-app notification whenever a user saves or unsaves an item. */
export async function notifySaveStateChange(params: {
  client: SupabaseClient;
  user: { id: string; email?: string; fullName?: string };
  action: "saved" | "unsaved";
  itemType: string;
  itemTitle: string;
  href: string;
  entityType: string;
  entityId?: string;
}): Promise<void> {
  const cleanTitle = params.itemTitle.trim().slice(0, 80) || params.itemType;
  const isSaved = params.action === "saved";

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const res = await createNotificationIfEnabled(params.client, {
      recipientUserId: params.user.id,
      recipientEmail: params.user.email,
      recipientName: params.user.fullName,
      type: "system",
      title: isSaved ? `${params.itemType} Saved` : `${params.itemType} Unsaved`,
      message: isSaved
        ? `Saved "${cleanTitle}" to your HackPrep account.`
        : `Removed "${cleanTitle}" from your saved ${params.itemType.toLowerCase()}s.`,
      href: params.href,
      relatedEntityType: params.entityType,
      relatedEntityId: params.entityId,
    });
    if (res.created || res.reason === "disabled_by_user_preference") return;
  }
}
