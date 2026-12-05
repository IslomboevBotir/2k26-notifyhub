import { appendFileSync } from "node:fs";
import { Channel } from "./Channel.js";

export class FileChannel implements Channel {
  readonly name = "file";
  send(recipient: string, message: string): boolean {
    try {
      appendFileSync("notifications.log", `[${new Date().toISOString()}] [FILE → ${recipient}] ${message}\n`, "utf-8");
      console.log(`\n[FILE → ${recipient}] ${message}`);
      return true;
    } catch {
      return false;
    }
  }
}
