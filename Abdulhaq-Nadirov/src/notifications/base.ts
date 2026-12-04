import { Channel } from "../channels/base";
import { LocaleFactory, MessageTemplate, UzFactory } from "../locales/factories";
import { Recipient } from "../recipients/recipients";
import { NotificationHistory } from "../core/history";
import { Extra, Message, TextMessage, applyExtras } from "../decorators/message_decorators";
import { NotificationKind } from "./kind";

export interface SendReport {
    total: number;
    delivered: number;
}

/**
 * Bridge patterni - ABSTRAKSIYA tomoni.
 *
 * Notification ichida Channel ga havola bor (ko'prik). Tur (alert/reminder/promo)
 * va kanal bir-biridan mustaqil o'zgaradi: 3 tur x 4 kanal = 12 ta klass o'rniga
 * 3 + 4 = 7 ta klass yetadi. Yangi kanal qo'shilsa bu yerga tegilmaydi.
 *
 * Bundan tashqari:
 *  - shablonni LocaleFactory dan oladi (Abstract Factory)
 *  - qo'shimchalarni Decorator lar bilan o'raydi
 *  - natijani NotificationHistory ga yozadi (Singleton)
 */
export abstract class Notification {
    abstract readonly kind: NotificationKind;

    constructor(
        protected readonly channel: Channel,
        protected readonly locale: LocaleFactory = new UzFactory()
    ) {}

    // har bir tur o'ziga kerakli shablonni fabrikadan soraydi
    protected abstract getTemplate(): MessageTemplate;

    compose(text: string, extras: Extra[] = []): string {
        const base: Message = new TextMessage(this.getTemplate().render(text));
        return applyExtras(base, extras, this.locale.signature()).getText();
    }

    send(to: Recipient, text: string, extras: Extra[] = []): SendReport {
        const body = this.compose(text, extras);
        const users = to.getUsers();
        // console.log(users)
        const history = NotificationHistory.getInstance();
        let delivered = 0;

        for (const user of users) {
            let ok: boolean;
            try {
                ok = this.channel.send(user, body, this.kind);
            } catch (e) {
                console.log(`[${this.channel.name}] xato: ${(e as Error).message}`);
                ok = false;
            }
			if (ok) delivered++

            history.add({
                time: new Date(),
                kind: this.kind,
                channel: this.channel.name,
                locale: this.locale.code,
                recipient: user.name,
                text: body,
                success: ok,
            });
        }
        return { total: users.length, delivered };
    }
}
