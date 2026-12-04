import { Channel } from "./base";
import { User } from "../recipients/recipients";
import { NotificationKind } from "../notifications/kind";

/**
 * "Tashqi kutubxona" dagi eski SMS shlyuz.
 * Shartga ko'ra bu klassni O'ZGARTIRIB BO'LMAYDI, shuning uchun nomlar ham python uslubida qoldi.
 * 200 - muvaffaqiyatli, 400 - xato.
 */
export class LegacySmsGateway {
    send_sms(phone: string, payload: Buffer, priority_code: number): number {
        if (!/^\+998\d{9}$/.test(phone) || priority_code < 1 || priority_code > 3) {
            console.log(`[SMS-GATEWAY] 400: ${phone} raqamiga yuborib bo'lmadi`);
            return 400;
        }
        console.log(`[SMS → ${phone}] ${payload.toString("utf-8")}`);
        return 200;
    }
}

/**
 * Adapter patterni.
 *
 * LegacySmsGateway interfeysi bizning Channel.send(recipient, text) ga to'g'ri kelmaydi:
 * u telefon raqam, bytes va priority_code kutadi, javobiga esa son qaytaradi.
 * Adapter shu farqni yopadi:
 *   - matnni Buffer (bytes) ga o'giradi
 *   - bildirishnoma turini priority_code ga aylantiradi (alert=1, reminder=2, promo=3)
 *   - 200/400 javobni true/false ga o'zgartiradi
 * Natijada qolgan tizim SMS ni ham oddiy kanal deb biladi.
 */
export class SmsChannelAdapter implements Channel {
    readonly name = "sms";

    private static readonly PRIORITY: Record<NotificationKind, number> = {
        alert: 1,
        reminder: 2,
        promo: 3,
    };

    constructor(private readonly gateway: LegacySmsGateway = new LegacySmsGateway()) {}

    send(recipient: User, text: string, kind: NotificationKind): boolean {
        if (!recipient.phone) {
            console.log(`[SMS] ${recipient.name} ning telefon raqami yo'q`);
            return false;
        }
        const payload = Buffer.from(text, "utf-8");
        const code = this.gateway.send_sms(recipient.phone, payload, SmsChannelAdapter.PRIORITY[kind]);
        return code === 200;
    }
}
