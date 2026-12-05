/**
 * @pattern Bridge (Abstraction - Abstraksiya)
 * @purpose Bildirishnoma turi (Alert, Reminder, Promo) va yetkazib berish kanalini
 * (`Channel`) bog'lovchi abstraksiya. Yangi kanal qo'shilganda ushbu klasslar o'zgarmaydi.
 */

import { Channel, NotificationCategory } from "../channels/base";
import { LocaleFactory, MessageTemplate } from "../locales/factories";
import { MessageComponent } from "../decorators/messageDecorators";
import { Recipient, UserContact } from "../recipients/recipients";
import { NotificationHistory } from "../core/history";

export interface DispatchSummary {
  total: number;
  succeeded: number;
  failed: number;
}

export abstract class Notification {
  public abstract readonly category: NotificationCategory;

  constructor(
    protected readonly channel: Channel,
    protected readonly localeFactory: LocaleFactory
  ) {}

  protected abstract getTemplate(): MessageTemplate;

  public send(recipient: Recipient, messageComponent: MessageComponent): DispatchSummary {
    const template = this.getTemplate();
    const formattedMessage = template.render(messageComponent.getContent());
    const users = recipient.resolveUsers();
    const history = NotificationHistory.getInstance();

    let succeeded = 0;
    let failed = 0;

    for (const user of users) {
      const contact = this.resolveContactForChannel(user);
      const isSent = this.channel.send({
        recipientName: user.name,
        contact,
        formattedMessage,
        category: this.category,
      });

      if (isSent) {
        succeeded++;
      } else {
        failed++;
      }

      history.record({
        timestamp: new Date().toISOString(),
        category: this.category,
        channel: this.channel.name,
        locale: this.localeFactory.localeCode,
        recipient: user.name,
        message: formattedMessage,
        success: isSent,
      });
    }

    return {
      total: users.length,
      succeeded,
      failed,
    };
  }

  private resolveContactForChannel(user: UserContact): string {
    switch (this.channel.name) {
      case "sms":
        return user.phone;
      case "telegram":
        return user.telegram;
      case "file":
      case "console":
      default:
        return user.email;
    }
  }
}
