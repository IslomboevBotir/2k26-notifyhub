import { Channel } from "./base";
import { ConsoleChannel } from "./console";
import { FileChannel } from "./file";
import { TelegramChannel } from "./telegram";
import { LegacySmsGateway, SmsChannelAdapter } from "./sms_adapter";

type ChannelCreator = () => Channel;

/**
 * Factory Method (bonus)
 *
 * Kanalni nomi bo'yicha yaratadi: ChannelFactory.create("telegram").
 * Builder va menyu qaysi klass yaratilayotganini bilmaydi, faqat string beradi.
 * Yangi kanal kerak bo'lsa register() orqali qo'shiladi, boshqa joyni o'zgartirish shart emas.
 */
export class ChannelFactory {
    private static creators: Map<string, ChannelCreator> = new Map<string, ChannelCreator>([
        ["console", () => new ConsoleChannel()],
        ["file", () => new FileChannel()],
        ["telegram", () => new TelegramChannel()],
        ["sms", () => new SmsChannelAdapter(new LegacySmsGateway())],
    ]);

    static create(name: string): Channel {
        const creator = this.creators.get(name.trim().toLowerCase());
        if (!creator) {
            throw new Error(`Bunday kanal yo'q: "${name}". Mavjudlari: ${this.available().join(", ")}`);
        }
        return creator();
    }

    static register(name: string, creator: ChannelCreator): void {
        this.creators.set(name.toLowerCase(), creator);
    }

    static available(): string[] {
        return [...this.creators.keys()];
    }
}
