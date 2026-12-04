import { Channel } from "./base";
import { User } from "../recipients/recipients";

// Telegram imitatsiyasi, haqiqiy bot API ga so'rov yuborilmaydi
export class TelegramChannel implements Channel {
    readonly name = "telegram";

    send(recipient: User, text: string): boolean {
        if (!recipient.telegram) {
            console.log(`[TELEGRAM] ${recipient.name} da telegram username yo'q, o'tkazib yuborildi`);
            return false;
        }
		console.log(`[TELEGRAM → ${recipient.telegram}] ${text}`);
        return true;
    }
}
