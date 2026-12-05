import { Channel } from "./Channel.js";
import { ConsoleChannel } from "./ConsoleChannel.js";
import { FileChannel } from "./FileChannel.js";
import { TelegramChannel } from "./TelegramChannel.js";
import { SmsAdapter } from "./SmsAdapter.js";
import { LegacySmsService } from "./LegacySmsService.js";


export class ChannelFactory {
  static create(name: string): Channel {
    switch (name.toLowerCase()) {
      case "console": return new ConsoleChannel();
      case "file": return new FileChannel();
      case "telegram": return new TelegramChannel();
      case "sms": return new SmsAdapter(new LegacySmsService());
      default: throw new Error(`Unknown channel: ${name}`);
    }
  }
}
