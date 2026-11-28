import type { Channel, ChannelName } from "./Channel";
import { ConsoleChannel } from "./ConsoleChannel";
import { FileChannel } from "./FileChannel";
import { SmsChannelAdapter } from "./SmsChannelAdapter";
import { TelegramChannel } from "./TelegramChannel";

/** FACTORY (bonus): kanalni nomi bo'yicha yaratadi. */
export class ChannelFactory {
  static create(name: ChannelName): Channel {
    switch (name) {
      case "console":
        return new ConsoleChannel();
      case "file":
        return new FileChannel();
      case "telegram":
        return new TelegramChannel();
      case "sms":
        return new SmsChannelAdapter();
    }
  }
}