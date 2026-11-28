import type { Channel, ChannelName } from "./Channel";

export class ConsoleChannel implements Channel {
  readonly name: ChannelName = "console";

  send(recipient: string, text: string): boolean {
    console.log(`[Konsol → ${recipient}] ${text}`);
    return true;
  }
}