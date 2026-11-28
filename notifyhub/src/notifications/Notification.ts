import type { Channel } from "../channels/Channel";
import { NotificationHistory } from "../core/history";
import type { Message } from "../decorators/Message";
import type { NotificationKind } from "./NotificationKind";

/**
 * BRIDGE (abstraksiya tomoni): bildirishnoma turi.
 * Yetkazish usulini o'zi bilmaydi, `channel` maydoni orqali topshiradi (ko'prik).
 * Natija SINGLETON tarixiga yoziladi.
 */
export abstract class Notification {
  protected abstract readonly kind: NotificationKind;

  constructor(protected readonly channel: Channel) {}

  send(recipient: string, message: Message): boolean {
    const text = message.getText();
    const success = this.channel.send(recipient, text, this.kind);

    NotificationHistory.getInstance().record({
      at: new Date(),
      kind: this.kind,
      channel: this.channel.name,
      recipient,
      text,
      success,
    });
    return success;
  }
}