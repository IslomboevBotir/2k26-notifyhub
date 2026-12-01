import type { NotificationKind } from "./NotificationKind";
import { Notification } from "./Notification";

export class AlertNotification extends Notification {
  protected readonly kind: NotificationKind = "alert";
}

export class ReminderNotification extends Notification {
  protected readonly kind: NotificationKind = "reminder";
}

export class PromoNotification extends Notification {
  protected readonly kind: NotificationKind = "promo";
}