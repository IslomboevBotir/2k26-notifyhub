import { Channel, ConsoleChannel, FileChannel, TelegramChannel } from "./Channel";
import { SmsChannelAdapter } from "./SmsAdapter";
import { ChannelName } from "../common";

// Factory Method: kanal nomi bo'yicha mos Channel'ni yaratadi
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
