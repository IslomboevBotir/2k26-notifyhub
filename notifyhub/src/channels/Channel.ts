import type { NotificationKind } from "../notifications/NotificationKind";

export const CHANNEL_NAMES = ["console", "file", "telegram", "sms"] as const;
export type ChannelName = (typeof CHANNEL_NAMES)[number];

/**
 * BRIDGE (realizatsiya tomoni): yetkazish usuli interfeysi.
 * Bildirishnoma klasslari faqat shu interfeysni biladi, aniq kanalni emas.
 * Eslatma: `kind` parametri Adapter (SMS priority_code) uchun kerak.
 */
export interface Channel {
  readonly name: ChannelName;
  send(recipient: string, text: string, kind: NotificationKind): boolean;
}