import type { Channel } from "./channel";

class LegacySmsGateway {
    send_sms(phone: string, payload: Buffer, priority_code: number): number {
        if (!/^\+\d+$/.test(phone)) {
            return 400;
        }

        console.log(`[SMS → ${phone}] ${payload.toString("utf8")}`);
        return 200;
    }
}

// Adapter Pattern: eski SMS xizmatini moslashtirish
export class SmsChannelAdapter implements Channel {
    private gateway = new LegacySmsGateway();

    constructor(private notificationType: string) {}

    send(recipient: string, text: string): boolean {
        const priorities: Record<string, number> = {
            alert: 1,
            reminder: 2,
            promo: 3
        };

        const priority = priorities[this.notificationType];

        if (priority === undefined) {
            return false;
        }

        return this.gateway.send_sms(
            recipient,
            Buffer.from(text, "utf8"),
            priority
        ) === 200;
    }
}