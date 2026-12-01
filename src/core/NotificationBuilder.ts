import { NotificationType, Locale, ChannelName } from "../common";
import { DecoratorName } from "../decorators/MessageDecorators";
import { Recipient } from "../recipients/Recipient";

export interface SendRequest {
    type: NotificationType;
    locale: Locale;
    channel: ChannelName;
    recipient: Recipient;
    text: string;
    decorators: DecoratorName[];
}

// Builder: yuborish so'rovini qadam-baqadam, zanjir (chaining) orqali yig'adi
export class NotificationBuilder {
    private _type?: NotificationType;
    private _locale: Locale = "uz";
    private _channel?: ChannelName;
    private _recipient?: Recipient;
    private _text?: string;
    private _decorators: DecoratorName[] = [];

    type(value: NotificationType): this {
        this._type = value;
        return this;
    }

    locale(value: Locale): this {
        this._locale = value;
        return this;
    }

    channel(value: ChannelName): this {
        this._channel = value;
        return this;
    }

    to(value: Recipient): this {
        this._recipient = value;
        return this;
    }

    text(value: string): this {
        this._text = value;
        return this;
    }

    withTimestamp(): this {
        this._decorators.push("timestamp");
        return this;
    }

    withSignature(): this {
        this._decorators.push("signature");
        return this;
    }

    withEncrypt(): this {
        this._decorators.push("encrypt");
        return this;
    }

    withUrgent(): this {
        this._decorators.push("urgent");
        return this;
    }

    build(): SendRequest {
        if (!this._type || !this._channel || !this._recipient || this._text === undefined) {
            throw new Error("NotificationBuilder: majburiy maydonlar to'ldirilmagan");
        }
        return {
            type: this._type,
            locale: this._locale,
            channel: this._channel,
            recipient: this._recipient,
            text: this._text,
            decorators: [...this._decorators],
        };
    }
}
