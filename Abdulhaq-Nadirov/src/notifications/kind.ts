export type NotificationKind = "alert" | "reminder" | "promo";

export const KINDS: NotificationKind[] = ["alert", "reminder", "promo"];

export function isKind(value: string): value is NotificationKind {
    return (KINDS as string[]).includes(value);
}
