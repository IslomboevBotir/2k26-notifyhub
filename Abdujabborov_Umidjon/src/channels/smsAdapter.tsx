/**
 * @pattern Adapter (Structural Pattern)
 * @purpose Tashqi kutubxonadagi o'zgartirib bo'lmaydigan `LegacySmsGateway` klassini
 * tizimning standart `Channel` interfeysiga moslashtiradi:
 * 1. Matnni `Buffer` (bytes) ga o'giradi;
 * 2. Bildirishnoma turini `priority_code` ga aylantiradi (alert -> 1, reminder -> 2, promo -> 3);
 * 3. HTTP uslubidagi javob kodini (200 / 400) `boolean` (true / false) ga o'giradi.
 */

import { Channel, DeliveryPayload, NotificationCategory } from "./base";

/**
 * Tashqi kutubxona klassi (o'zgartirish taqiqlangan)
 */
export class LegacySmsGateway {
  public sendSms(phone: string, payload: Buffer, priorityCode: number): number {
    if (!phone.startsWith("+") || phone.length < 9 || payload.length === 0) {
      return 400;
    }
    const decoded = payload.toString("utf-8");
    console.log(`[SMS (P:${priorityCode}) → ${phone}] ${decoded}`);
    return 200;
  }
}

export class SmsChannelAdapter implements Channel {
  public readonly name = "sms";
  private readonly gateway: LegacySmsGateway;

  constructor(gateway: LegacySmsGateway = new LegacySmsGateway()) {
    this.gateway = gateway;
  }

  public send(payload: DeliveryPayload): boolean {
    const bytePayload = Buffer.from(payload.formattedMessage, "utf-8");
    const priorityCode = this.mapPriority(payload.category);
    const statusCode = this.gateway.sendSms(payload.contact, bytePayload, priorityCode);
    return statusCode === 200;
  }

  private mapPriority(category: NotificationCategory): number {
    const priorityMap: Record<NotificationCategory, number> = {
      alert: 1,
      reminder: 2,
      promo: 3,
    };
    return priorityMap[category];
  }
}
