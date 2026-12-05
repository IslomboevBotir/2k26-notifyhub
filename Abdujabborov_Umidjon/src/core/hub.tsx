/**
 * @pattern Facade (Structural Pattern - Bonus)
 * @purpose `NotifyHub` tizimining barcha murakkab ichki qismlarini (Builder, Factory,
 * Composite, Decorator, Singleton, Prototype) yagona va sodda interfeys ortiga yashiradi.
 */

import { NotificationCategory } from "../channels/base";
import { ChannelType } from "../channels/channelFactory";
import { NotificationBuilder } from "./builder";
import { NotificationHistory } from "./history";
import { Recipient, RecipientGroup, User } from "../recipients/recipients";
import { CampaignTemplate, DecoratorOption } from "../templates/campaignPrototype";
import { DispatchSummary } from "../notifications/base";

export interface SendRequest {
  category: NotificationCategory;
  locale: "uz" | "ru" | "en";
  channel: ChannelType;
  recipientKey: string;
  text: string;
  decorators: DecoratorOption[];
}

export class NotifyHub {
  private readonly recipients = new Map<string, Recipient>();
  private readonly templates = new Map<string, CampaignTemplate>();

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData(): void {
    // Foydalanuvchilar (Composite Leaf)
    const ali = new User({
      name: "Ali Valiyev",
      phone: "+998901112233",
      telegram: "@ali_dev",
      email: "ali@university.uz",
    });
    const malika = new User({
      name: "Malika Karimova",
      phone: "+998907778899",
      telegram: "@malika_k",
      email: "malika@university.uz",
    });
    const jasur = new User({
      name: "Jasur Toshmatov",
      phone: "+998935554433",
      telegram: "@jasur_t",
      email: "jasur@university.uz",
    });

    // Guruhlar (Composite Container - ichma-ich tuzilma)
    const group301 = new RecipientGroup("301-guruh", [ali, malika]);
    const group302 = new RecipientGroup("302-guruh", [jasur]);
    const course3 = new RecipientGroup("3-kurs", [group301, group302]);

    this.recipients.set("ali", ali);
    this.recipients.set("malika", malika);
    this.recipients.set("jasur", jasur);
    this.recipients.set("301-guruh", group301);
    this.recipients.set("302-guruh", group302);
    this.recipients.set("3-kurs", course3);

    // Tayyor shablonlar (Prototype)
    this.templates.set(
      "weekly-reminder",
      new CampaignTemplate(
        "weekly-reminder",
        "Haftalik dars eslatmasi",
        "reminder",
        "uz",
        "telegram",
        "3-kurs",
        "Dushanba kuni soat 09:00 da darslar boshlanadi",
        ["timestamp", "signature"]
      )
    );

    this.templates.set(
      "server-alert",
      new CampaignTemplate(
        "server-alert",
        "Tizim profilaktikasi (Alert)",
        "alert",
        "uz",
        "sms",
        "301-guruh",
        "Portalda texnik ishlar olib borilmoqda",
        ["urgent", "timestamp"]
      )
    );
  }

  public listRecipients(): string[] {
    return Array.from(this.recipients.keys());
  }

  public listTemplates(): CampaignTemplate[] {
    return Array.from(this.templates.values());
  }

  public getTemplateClone(templateId: string): CampaignTemplate | null {
    const original = this.templates.get(templateId);
    return original ? original.clone() : null;
  }

  public send(request: SendRequest): DispatchSummary {
    const recipient = this.recipients.get(request.recipientKey.toLowerCase());
    if (!recipient) {
      throw new Error(
        `Qabul qiluvchi topilmadi: "${request.recipientKey}". Mavjudlar: ${this.listRecipients().join(", ")}`
      );
    }

    const builder = new NotificationBuilder()
      .type(request.category)
      .localeCode(request.locale)
      .channel(request.channel)
      .to(recipient)
      .text(request.text);

    for (const dec of request.decorators) {
      if (dec === "timestamp") builder.withTimestamp();
      if (dec === "signature") builder.withSignature();
      if (dec === "encrypt") builder.withEncryption();
      if (dec === "urgent") builder.withUrgent();
    }

    const job = builder.build();
    return job.execute();
  }

  public showHistory(): void {
    const entries = NotificationHistory.getInstance().getAll();
    if (entries.length === 0) {
      console.log("📭 Hozircha yuborilgan bildirishnomalar tarixi bo'sh.");
      return;
    }

    console.log("\n📜 Yuborilgan bildirishnomalar tarixi:");
    entries.forEach((item, index) => {
      const status = item.success ? "✅" : "❌";
      console.log(
        `${index + 1}. ${status} [${item.channel.toUpperCase()} | ${item.category} | ${item.locale}] -> ${item.recipient}: ${item.message}`
      );
    });
  }

  public showStats(): void {
    const stats = NotificationHistory.getInstance().getStats();
    console.log("\n📊 Statistika:");
    console.log(`Jami yuborilgan: ${stats.totalSent}`);
    console.log(
      `  console: ${stats.byChannel.console ?? 0} | file: ${stats.byChannel.file ?? 0} | telegram: ${
        stats.byChannel.telegram ?? 0
      } | sms: ${stats.byChannel.sms ?? 0}`
    );
    console.log(
      `  alert: ${stats.byCategory.alert} | reminder: ${stats.byCategory.reminder} | promo: ${stats.byCategory.promo}`
    );
    console.log(`  Xatolar: ${stats.failedCount}`);
  }
}
