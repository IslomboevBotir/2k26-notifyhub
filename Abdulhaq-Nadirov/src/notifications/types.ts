import { Notification } from "./base";
import { Channel } from "../channels/base";
import { LocaleFactory } from "../locales/factories";
import { NotificationKind } from "./kind";

// Bridge abstraksiyasining aniq turlari. Ular faqat qaysi shablon kerakligini biladi xolos

export class AlertNotification extends Notification {
    readonly kind = "alert";
    protected getTemplate() {
        return this.locale.createAlertTemplate();
    }
}

export class ReminderNotification extends Notification {
    readonly kind = "reminder";
    protected getTemplate() {
        return this.locale.createReminderTemplate();
    }
}

export class PromoNotification extends Notification {
    readonly kind = "promo";
    protected getTemplate() {
        return this.locale.createPromoTemplate();
    }
}

export function createNotification(kind: NotificationKind, channel: Channel, locale: LocaleFactory): Notification {
    switch (kind) {
        case "alert": return new AlertNotification(channel, locale);
        case "reminder": return new ReminderNotification(channel, locale);
        case "promo": return new PromoNotification(channel, locale);
    }
}
