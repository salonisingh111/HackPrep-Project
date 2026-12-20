export const NOTIFICATIONS_UPDATED_EVENT = "hackprep:notifications-updated";

/** Notifies the header NotificationCenter to refresh immediately after a mutation. */
export function emitNotificationsUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
  }
}
