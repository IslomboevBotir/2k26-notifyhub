import type { Channel, ChannelName } from "../channels/Channel";
import { ChannelFactory } from "../channels/ChannelFactory";
import { PlainMessage } from "../decorators/Message";
import type { Message } from "../decorators/Message";
import { decorate } from "../decorators/messageDecorators";
import type { DecoratorName } from "../decorators/messageDecorators";
import { getLocaleFactory } from "../locales/factories";
import type { Locale, LocaleFactory } from "../locales/factories";
import type { Notification } from "../notifications/Notification";
import type { NotificationKind } from "../notifications/NotificationKind";
import { AlertNotification, PromoNotification, ReminderNotification } from "../notifications/types";
import { NotificationHistory } from "./history";

export interface SendRequest {
  kind: NotificationKind;
  locale: Locale;
  channel: ChannelName;
  recipient: string;
  text: string;
  decorators: DecoratorName[];
}

/**
 * FACADE (bonus): main.ts uchun bitta oddiy kirish eshigi.
 * Ichkarida barcha patternlar to'g'ri tartibda ulanadi.
 */
export class NotifyHub {
  send(request: SendRequest): boolean {
    // 1) ABSTRACT FACTORY: bitta tilning shablonlar oilasi
    const localeFactory = getLocaleFactory(request.locale);
    const rendered = this.renderTemplate(localeFactory, request.kind, request.text);

    // 2) DECORATOR: xabarni ketma-ket o'rash
    let message: Message = new PlainMessage(rendered);
    for (const name of request.decorators) {
      message = decorate(message, name);
    }

    // 3) BRIDGE: tur (abstraksiya) + kanal (realizatsiya)
    const channel = ChannelFactory.create(request.channel);
    const notification = this.createNotification(request.kind, channel);

    return notification.send(request.recipient, message);
  }

  showHistory(): void {
    NotificationHistory.getInstance().printHistory();
  }

  showStats(): void {
    NotificationHistory.getInstance().printStats();
  }

  private renderTemplate(factory: LocaleFactory, kind: NotificationKind, text: string): string {
    switch (kind) {
      case "alert":
        return factory.createAlertTemplate().render(text);
      case "reminder":
        return factory.createReminderTemplate().render(text);
      case "promo":
        return factory.createPromoTemplate().render(text);
    }
  }

  private createNotification(kind: NotificationKind, channel: Channel): Notification {
    switch (kind) {
      case "alert":
        return new AlertNotification(channel);
      case "reminder":
        return new ReminderNotification(channel);
      case "promo":
        return new PromoNotification(channel);
    }
  }
}