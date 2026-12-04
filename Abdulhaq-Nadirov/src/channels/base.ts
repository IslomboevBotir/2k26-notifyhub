import { User } from "../recipients/recipients";
import { NotificationKind } from "../notifications/kind";

/*
 * Bridge patterni - REALIZATSIYA tomoni.
 *
 * Channel faqat xabarni qanday yetkazishni biladi (konsol, fayl, telegram, sms).
 * Bildirishnoma turi bilan ishi yoq, shuning uchun yangi kanal qo'shilsa
 * Notification klasslariga umuman tegilmaydi.
 *
 * kind parametri faqat sms adapterga kerak (priority_code uchun), qolganlar uni ishlatmaydi
 */
export interface Channel {
    readonly name: string;
    send(recipient: User, text: string, kind: NotificationKind): boolean;
}
