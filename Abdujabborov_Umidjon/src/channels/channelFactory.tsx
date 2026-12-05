/**
 * @pattern Factory Method (Creational Pattern - Bonus)
 * @purpose Kanal nomi (string) bo'yicha mos `Channel` obyektini yaratib beradi.
 * Yangi kanal qo'shilganda mijoz kodini o'zgartirmaslik imkonini beradi.
 */

import { Channel } from "./base";
import { ConsoleChannel } from "./console";
import { FileChannel } from "./file";
import { TelegramChannel } from "./telegram";
import { SmsChannelAdapter } from "./smsAdapter";

export type ChannelType = "console" | "file" | "telegram" | "sms";

export class ChannelFactory {
  public static create(type: ChannelType): Channel {
    switch (type) {
      case "console":
        return new ConsoleChannel();
      case "file":
        return new FileChannel();
      case "telegram":
        return new TelegramChannel();
      case "sms":
        return new SmsChannelAdapter();
      default:
        throw new Error(`Noma'lum kanal turi: ${type}`);
    }
  }
}
