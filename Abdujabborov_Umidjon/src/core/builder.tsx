/**
 * @pattern Builder (Creational Pattern - Bonus)
 * @purpose Murakkab bildirishnoma obyektini (turi, tili, kanali, qabul qiluvchisi,
 * matni va dekoratorlar zanjiri) bosqichma-bosqich va o'qilishi oson usulda yig'adi.
 */

import { NotificationCategory } from "../channels/base";
import { ChannelFactory, ChannelType } from "../channels/channelFactory";
import { getLocaleFactory } from "../locales/factories";
import {
  EncryptDecorator,
  MessageComponent,
  PlainMessage,
  SignatureDecorator,
  TimestampDecorator,
  UrgentDecorator,
} from "../decorators/messageDecorators";
import { Notification, DispatchSummary } from "../notifications/base";
import {
  AlertNotification,
  PromoNotification,
  ReminderNotification,
} from "../notifications/types";
import { Recipient } from "../recipients/recipients";

export interface BuiltNotificationJob {
  notification: Notification;
  recipient: Recipient;
  messageComponent: MessageComponent;
  execute(): DispatchSummary;
}

export class NotificationBuilder {
  private category: NotificationCategory = "reminder";
  private locale: "uz" | "ru" | "en" = "uz";
  private channelType: ChannelType = "console";
  private recipient: Recipient | null = null;
  private rawText: string = "";
  private decorators: Array<"timestamp" | "signature" | "encrypt" | "urgent"> = [];

  public type(category: NotificationCategory): this {
    this.category = category;
    return this;
  }

  public localeCode(locale: "uz" | "ru" | "en"): this {
    this.locale = locale;
    return this;
  }

  public channel(channelType: ChannelType): this {
    this.channelType = channelType;
    return this;
  }

  public to(recipient: Recipient): this {
    this.recipient = recipient;
    return this;
  }

  public text(rawText: string): this {
    this.rawText = rawText;
    return this;
  }

  public withTimestamp(): this {
    this.decorators.push("timestamp");
    return this;
  }

  public withSignature(): this {
    this.decorators.push("signature");
    return this;
  }

  public withEncryption(): this {
    this.decorators.push("encrypt");
    return this;
  }

  public withUrgent(): this {
    this.decorators.push("urgent");
    return this;
  }

  public build(): BuiltNotificationJob {
    if (!this.recipient) {
      throw new Error("Qabul qiluvchi tanlanmagan!");
    }
    if (!this.rawText.trim()) {
      throw new Error("Xabar matni bo'sh bo'lishi mumkin emas!");
    }

    const channel = ChannelFactory.create(this.channelType);
    const factory = getLocaleFactory(this.locale);

    let notification: Notification;
    switch (this.category) {
      case "alert":
        notification = new AlertNotification(channel, factory);
        break;
      case "reminder":
        notification = new ReminderNotification(channel, factory);
        break;
      case "promo":
        notification = new PromoNotification(channel, factory);
        break;
    }

    let component: MessageComponent = new PlainMessage(this.rawText);
    for (const dec of this.decorators) {
      switch (dec) {
        case "urgent":
          component = new UrgentDecorator(component);
          break;
        case "timestamp":
          component = new TimestampDecorator(component);
          break;
        case "signature":
          component = new SignatureDecorator(component);
          break;
        case "encrypt":
          component = new EncryptDecorator(component);
          break;
      }
    }

    const targetRecipient = this.recipient;
    return {
      notification,
      recipient: targetRecipient,
      messageComponent: component,
      execute: () => notification.send(targetRecipient, component),
    };
  }
}
