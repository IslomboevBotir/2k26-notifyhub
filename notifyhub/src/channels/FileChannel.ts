import { appendFileSync } from "node:fs";
import type { Channel, ChannelName } from "./Channel";

export class FileChannel implements Channel {
  readonly name: ChannelName = "file";

  constructor(private readonly path = "notifyhub.log") {}

  send(recipient: string, text: string): boolean {
    try {
      appendFileSync(this.path, `${recipient}: ${text}\n`, "utf-8");
      console.log(`[Fayl → ${this.path}] ${recipient}: ${text}`);
      return true;
    } catch {
      return false;
    }
  }
}