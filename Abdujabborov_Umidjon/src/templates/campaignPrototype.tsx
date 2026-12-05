/**
 * @pattern Prototype (Creational Pattern - Bonus)
 * @purpose Tayyor tarqatma shablonlarini (`clone()` metodi orqali) nusxalash imkonini beradi.
 * Nusxa olinganda asl shablon o'zgarmaydi, faqat kerakli maydonlar (matn, qabul qiluvchi) tahrirlanadi.
 */

import { NotificationCategory } from "../channels/base";
import { ChannelType } from "../channels/channelFactory";

export type DecoratorOption = "timestamp" | "signature" | "encrypt" | "urgent";

export interface Prototype<T> {
  clone(): T;
}

export class CampaignTemplate implements Prototype<CampaignTemplate> {
  constructor(
    public readonly id: string,
    public title: string,
    public category: NotificationCategory,
    public locale: "uz" | "ru" | "en",
    public channel: ChannelType,
    public recipientKey: string,
    public text: string,
    public decorators: DecoratorOption[]
  ) {}

  public clone(): CampaignTemplate {
    return new CampaignTemplate(
      this.id,
      this.title,
      this.category,
      this.locale,
      this.channel,
      this.recipientKey,
      this.text,
      [...this.decorators]
    );
  }
}
