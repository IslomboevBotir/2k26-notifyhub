import { ChannelFactory } from "../channels/factory";
import { getLocaleFactory } from "../locales/factories";
import { Recipient } from "../recipients/recipients";
import { Extra } from "../decorators/message_decorators";
import { Notification, SendReport } from "../notifications/base";
import { createNotification } from "../notifications/types";
import { NotificationKind, isKind } from "../notifications/kind";

// build() natijasi - yuborishga tayyor bildirishnoma
export class PreparedNotification {
    constructor(
        readonly notification: Notification,
        readonly recipient: Recipient,
        readonly text: string,
        readonly extras: Extra[]
    ) {}

    preview(): string {
        return this.notification.compose(this.text, this.extras);
    }

    send(): SendReport {
        return this.notification.send(this.recipient, this.text, this.extras);
    }
}

/**
 * Builder (bonus)
 *
 * Bildirishnoma uchun parametrlar ko'p: tur, til, kanal, kimga, matn, qo'shimchalar.
 * Hamasini bitta konstruktorga tiqish noqulay, shuning uchun qadamma-qadam yig'amiz:
 *
 *   new NotificationBuilder().type("alert").locale("uz").channel("sms")
 *       .to(group).text("...").withTimestamp().build()
 *
 * build() ichida kanal ChannelFactory dan, til LocaleFactory dan olinadi.
 */
export class NotificationBuilder {
    private kind: NotificationKind = "alert";
    private localeCode = "uz";
    private channelName = "console";
    private recipient?: Recipient;
    private body = "";
    private extraList: Extra[] = [];

    type(kind: string): this {
        const k = kind.trim().toLowerCase();
        if (!isKind(k)) throw new Error(`Noma'lum tur: "${kind}"`);
        this.kind = k;
        return this;
    }

    locale(code: string): this {
        this.localeCode = code;
        return this;
    }

    channel(name: string): this {
        this.channelName = name;
        return this;
    }

    to(recipient: Recipient): this {
        this.recipient = recipient;
        return this;
    }

    text(text: string): this {
		this.body = text;
        return this;
    }

    withTimestamp(): this { this.extraList.push("timestamp"); return this; }
    withSignature(): this { this.extraList.push("signature"); return this; }
    encrypted(): this { this.extraList.push("encrypt"); return this; }
    urgent(): this { this.extraList.push("urgent"); return this; }

    extras(list: Extra[]): this {
        this.extraList.push(...list);
        return this;
    }

    build(): PreparedNotification {
        if (!this.recipient) throw new Error("Qabul qiluvchi ko'rsatilmagan");
        if (!this.body.trim()) throw new Error("Matn bo'sh bo'lishi mumkin emas");

        const channel = ChannelFactory.create(this.channelName);
        const locale = getLocaleFactory(this.localeCode);
        const notification = createNotification(this.kind, channel, locale);

        return new PreparedNotification(notification, this.recipient, this.body.trim(), [...this.extraList]);
    }
}
