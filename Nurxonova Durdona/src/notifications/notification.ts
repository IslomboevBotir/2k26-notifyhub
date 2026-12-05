import type { Channel } from "../channels/channel";

// Bridge Pattern
export abstract class Notification {
    constructor(protected channel: Channel) {}

    abstract getType(): string;

    send(recipient: string, text: string): boolean {
        return this.channel.send(recipient, text);
    }
}

export class AlertNotification extends Notification {
    getType(): string {
        return "alert";
    }
}

export class ReminderNotification extends Notification {
    getType(): string {
        return "reminder";
    }
}

export class PromoNotification extends Notification {
    getType(): string {
        return "promo";
    }
}