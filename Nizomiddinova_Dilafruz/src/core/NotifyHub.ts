import { NotificationHistory } from "./NotificationHistory.js";
import { NotificationBuilder } from "./NotificationBuilder.js";
import { ChannelFactory } from "../channels/ChannelFactory.js";
import { UserRecipient } from "../recipients/UserRecipient.js";
import { RecipientComponent } from "../recipients/RecipientComponent.js";
import { RecipientGroup } from "../recipients/RecipientGroup.js";
import { NotificationFactory, UzbekNotificationFactory, RussianNotificationFactory, EnglishNotificationFactory } from "../locales/NotificationFactory.js";
import { SimpleMessage } from "../decorators/SimpleMessage.js";
import { Message } from "../decorators/Message.js";
import { TimestampDecorator } from "../decorators/TimestampDecorator.js";
import { SignatureDecorator } from "../decorators/SignatureDecorator.js";
import { EncryptDecorator } from "../decorators/EncryptDecorator.js";
import { UrgentDecorator } from "../decorators/UrgentDecorator.js";

export class NotifyHub {
  private history = NotificationHistory.getInstance();
  private recipientGroups = new Map<string, RecipientComponent>();

  constructor() { this.seedRecipients(); }

  private seedRecipients(): void {
    const course = new RecipientGroup("3-kurs");
    course.add(new UserRecipient("Ali", "+998901112233", ChannelFactory.create("console")));
    course.add(new UserRecipient("Malika", "+998907778899", ChannelFactory.create("console")));
    this.recipientGroups.set("3-kurs", course);
  }

  private localeFactory(locale: string): NotificationFactory {
    if (locale === "ru") return new RussianNotificationFactory();
    if (locale === "en") return new EnglishNotificationFactory();
    return new UzbekNotificationFactory();
  }

  send(typeName: "alert" | "reminder" | "promo", locale: string, channelName: string, recipientName: string, text: string, extras: string[]): void {
    const notification = new NotificationBuilder().type(typeName).channel(channelName).text(text).build();
    const factory = this.localeFactory(locale);
    const template = typeName === "alert" ? factory.createAlert() : typeName === "reminder" ? factory.createReminder() : factory.createPromotion();

    let message: Message = new SimpleMessage(template.render(text));
    for (const extra of extras.map(x => x.trim().toLowerCase())) {
      if (extra === "timestamp") message = new TimestampDecorator(message);
      if (extra === "signature") message = new SignatureDecorator(message);
      if (extra === "encrypt") message = new EncryptDecorator(message);
      if (extra === "urgent") message = new UrgentDecorator(message);
    }

    const recipient = this.recipientGroups.get(recipientName);
    let sent = 0;
    let failed = 0;
    if (recipient instanceof RecipientGroup) {
      for (const child of recipient.getChildren()) {
        if (child instanceof UserRecipient) {
          const ok = notification.sendWithMessage(child.getContact(), message.getContent());
          ok ? sent++ : failed++;
          this.history.addRecord({ recipient: child.getContact(), type: typeName, channel: channelName, message: message.getContent(), date: new Date(), success: ok });
        }
      }
    } else {
      const ok = notification.sendWithMessage(recipientName, message.getContent());
      ok ? sent++ : failed++;
      this.history.addRecord({ recipient: recipientName, type: typeName, channel: channelName, message: message.getContent(), date: new Date(), success: ok });
    }
    console.log(`\n✅ Yuborildi: ${sent} tadan ${sent + failed} tasi${failed ? ` | Xato: ${failed}` : ""}`);
  }

  showHistory(): void { this.history.showHistory(); }
  showStats(): void { this.history.showStats(); }
}
