import {
    ConsoleChannel,
    FileChannel,
    TelegramChannel
} from "../channels/channel";

import type { Channel } from "../channels/channel";
import { SmsChannelAdapter } from "../channels/sms-adapter";

import {
    AlertNotification,
    ReminderNotification,
    PromoNotification
} from "../notifications/notification";

import {
    UzFactory,
    RuFactory,
    EnFactory
} from "../locales/factories";

import {
    BasicMessage,
    TimestampDecorator,
    SignatureDecorator,
    EncryptDecorator,
    UrgentDecorator
} from "../decorators/decorators";

import type { Message } from "../decorators/decorators";
import type { Recipient } from "../recipients/recipients";

// Builder: xabarni bosqichma-bosqich yaratish
export class NotificationBuilder {
    private _type = "alert";
    private _locale = "uz";
    private _channel = "console";
    private _recipient!: Recipient;
    private _text = "";
    private options: string[] = [];

    type(value: string) {
        this._type = value;
        return this;
    }

    locale(value: string) {
        this._locale = value;
        return this;
    }

    channel(value: string) {
        this._channel = value;
        return this;
    }

    to(value: Recipient) {
        this._recipient = value;
        return this;
    }

    text(value: string) {
        this._text = value;
        return this;
    }

    withTimestamp() {
        this.options.push("timestamp");
        return this;
    }

    withSignature() {
        this.options.push("signature");
        return this;
    }

    withEncrypt() {
        this.options.push("encrypt");
        return this;
    }

    withUrgent() {
        this.options.push("urgent");
        return this;
    }

    build() {
        const factory =
            this._locale === "ru" ? new RuFactory() :
            this._locale === "en" ? new EnFactory() :
            new UzFactory();

        const template =
            this._type === "alert" ? factory.createAlertTemplate() :
            this._type === "reminder" ? factory.createReminderTemplate() :
            factory.createPromoTemplate();

        let message: Message = new BasicMessage(
            template.render(this._text)
        );

        for (const option of this.options) {
            if (option === "timestamp")
                message = new TimestampDecorator(message);

            if (option === "signature")
                message = new SignatureDecorator(message);

            if (option === "encrypt")
                message = new EncryptDecorator(message);

            if (option === "urgent")
                message = new UrgentDecorator(message);
        }

        let channel: Channel;

        switch (this._channel) {
            case "file":
                channel = new FileChannel();
                break;

            case "telegram":
                channel = new TelegramChannel();
                break;

            case "sms":
                channel = new SmsChannelAdapter(this._type);
                break;

            default:
                channel = new ConsoleChannel();
        }

        const notification =
            this._type === "alert" ? new AlertNotification(channel) :
            this._type === "reminder" ? new ReminderNotification(channel) :
            new PromoNotification(channel);

        return {
            notification,
            recipient: this._recipient,
            text: message.render(),
            channel: this._channel
        };
    }
}