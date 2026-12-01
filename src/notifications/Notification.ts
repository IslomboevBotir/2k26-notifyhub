import { Channel } from "../channels/Channel";
import { NotificationType } from "../common";

export abstract class Notification {
    constructor(protected channel: Channel) {
    }

    abstract getType(): NotificationType;

    async send(recipient: string, text: string): Promise<boolean> {
        return this.channel.send(recipient, text, this.getType());
    }
}

export class AlertNotification extends Notification {
    getType(): NotificationType {
        return "alert";
    }
}

export class ReminderNotification extends Notification {
    getType(): NotificationType {
        return "reminder";
    }
}

export class PromoNotification extends Notification {
    getType(): NotificationType {
        return "promo";
    }
}

export function createNotification(type: NotificationType, channel: Channel): Notification {
    switch (type) {
        case "alert":
            return new AlertNotification(channel);
        case "reminder":
            return new ReminderNotification(channel);
        case "promo":
            return new PromoNotification(channel);
    }
}
