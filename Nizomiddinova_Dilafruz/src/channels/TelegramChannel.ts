import { Channel } from "./Channel.js";

export class TelegramChannel implements Channel {
  readonly name = "telegram";
  send(recipient: string, message: string): boolean {
    console.log(`\n[TELEGRAM → ${recipient}] ${message}`);
    return true;
  }
}
