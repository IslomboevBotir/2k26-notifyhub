/**
 * @pattern Bridge (Concrete Implementor)
 * @purpose Telegram Bot API orqali xabar yuborishni imitatsiya qiluvchi kanal.
 */

import { Channel, DeliveryPayload } from "./base";

export class TelegramChannel implements Channel {
  public readonly name = "telegram";

  public send(payload: DeliveryPayload): boolean {
    if (!payload.contact) {
      return false;
    }
    console.log(`[TELEGRAM → ${payload.contact}] ${payload.formattedMessage}`);
    return true;
  }
}
