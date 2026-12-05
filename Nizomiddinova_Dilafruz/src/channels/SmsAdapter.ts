import { Channel, NotificationType } from "./Channel.js";
import { LegacySmsService } from "./LegacySmsService.js";

export class SmsAdapter implements Channel {
  readonly name = "sms";
  constructor(private legacySms: LegacySmsService) {}

  send(recipient: string, message: string, notificationType: NotificationType = "alert"): boolean {
    const payload = Buffer.from(message, "utf-8");
    const priorityCode = notificationType === "alert" ? 1 : notificationType === "reminder" ? 2 : 3;
    return this.legacySms.sendSms(recipient, payload, priorityCode) === 200;
  }
}

