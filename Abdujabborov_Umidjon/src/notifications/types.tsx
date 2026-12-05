/**
 * @pattern Bridge (Refined Abstractions)
 * @purpose Aniq bildirishnoma turlari: Ogohlantirish, Eslatma va Reklama.
 */

import { NotificationCategory } from "../channels/base";
import { MessageTemplate } from "../locales/factories";
import { Notification } from "./base";

export class AlertNotification extends Notification {
  public readonly category: NotificationCategory = "alert";

  protected getTemplate(): MessageTemplate {
    return this.localeFactory.createAlertTemplate();
  }
}

export class ReminderNotification extends Notification {
  public readonly category: NotificationCategory = "reminder";

  protected getTemplate(): MessageTemplate {
    return this.localeFactory.createReminderTemplate();
  }
}

export class PromoNotification extends Notification {
  public readonly category: NotificationCategory = "promo";

  protected getTemplate(): MessageTemplate {
    return this.localeFactory.createPromoTemplate();
  }
}
