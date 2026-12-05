export type NotificationType = "alert" | "reminder" | "promo";

export interface Channel {
  readonly name: string;
  send(recipient: string, message: string, notificationType?: NotificationType): boolean;
}
