export const NOTIFICATION_KINDS = ["alert", "reminder", "promo"] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];