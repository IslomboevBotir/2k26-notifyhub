/**
 * @pattern Bridge (Implementor - Realizatsiya interfeysi)
 * @purpose Bildirishnomalarni yetkazib berish kanallari uchun yagona kontrakt.
 * Abstraksiya (Notification) va realizatsiya (Channel) bir-biridan mustaqil rivojlanadi.
 */

export type NotificationCategory = "alert" | "reminder" | "promo";

export interface DeliveryPayload {
  recipientName: string;
  contact: string;
  formattedMessage: string;
  category: NotificationCategory;
}

export interface Channel {
  readonly name: string;
  send(payload: DeliveryPayload): boolean;
}
