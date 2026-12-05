import { Channel } from "./Channel.js";

export class ConsoleChannel implements Channel {
  readonly name = "console";
  send(recipient: string, message: string): boolean {
    console.log(`\n[CONSOLE → ${recipient}] ${message}`);
    return true;
  }
}
