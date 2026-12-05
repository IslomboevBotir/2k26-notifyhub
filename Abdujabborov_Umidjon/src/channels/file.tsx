/**
 * @pattern Bridge (Concrete Implementor)
 * @purpose Xabarlarni jurnal (log) fayliga saqlash kanali.
 */

import * as fs from "fs";
import * as path from "path";
import { Channel, DeliveryPayload } from "./base";

export class FileChannel implements Channel {
  public readonly name = "file";
  private readonly filePath: string;

  constructor(filePath: string = path.join(process.cwd(), "notifications.log")) {
    this.filePath = filePath;
  }

  public send(payload: DeliveryPayload): boolean {
    try {
      const line = `[FILE → ${payload.recipientName} (${payload.contact})] ${payload.formattedMessage}\n`;
      fs.appendFileSync(this.filePath, line, "utf-8");
      console.log(`[FILE → ${path.basename(this.filePath)}] Saqlandi (${payload.recipientName})`);
      return true;
    } catch {
      return false;
    }
  }
}
