import type { Channel, ChannelName } from "./Channel";

/** Telegram IMITATSIYA qilinadi: haqiqiy tarmoq so'rovi yo'q. */
export class TelegramChannel implements Channel {
  readonly name: ChannelName = "telegram";

  send(recipient: string, text: string): boolean {
    if (recipient.trim() === "") {
      return false;
    }
    console.log(`[Telegram → ${recipient}] ${text}`);
    return true;
  }
}