import { Channel } from "./Channel";
import { NotificationType } from "../common";

const PRIORITY_BY_TYPE: Record<NotificationType, number> = {
    alert: 1,
    reminder: 2,
    promo: 3,
};

export class LegacySmsGateway {
    sendSms(phone: string, payload: Buffer, priorityCode: number): number {
        const ok = Math.random() > 0.1;
        console.log(`[LegacySmsGateway] phone=${phone} bytes=${payload.length} priority=${priorityCode} → ${ok ? 200 : 400}`);
        return ok ? 200 : 400;
    }
}

export class SmsChannelAdapter implements Channel {
    private gateway: LegacySmsGateway;

    constructor(gateway: LegacySmsGateway = new LegacySmsGateway()) {
        this.gateway = gateway;
    }

    async send(recipient: string, text: string, type: NotificationType): Promise<boolean> {
        const payload = Buffer.from(text, "utf-8");
        const priorityCode = PRIORITY_BY_TYPE[type];
        const statusCode = this.gateway.sendSms(recipient, payload, priorityCode);
        console.log(`[SMS → ${recipient}] ${text}`);
        return statusCode === 200;
    }
}
