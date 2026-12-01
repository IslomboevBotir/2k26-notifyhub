import type { NotificationKind } from "../notifications/NotificationKind";
import type { Channel, ChannelName } from "./Channel";
import { LegacySmsGateway } from "./LegacySmsGateway";

const PRIORITY_CODES: Record<NotificationKind, number> = {
  alert: 1,
  reminder: 2,
  promo: 3,
};

/**
 * ADAPTER: LegacySmsGateway interfeysini bizning Channel interfeysiga moslaydi.
 *  1) matn (string) -> bytes
 *  2) bildirishnoma turi -> priority_code
 *  3) javob kodi (200/400) -> true/false
 */
export class SmsChannelAdapter implements Channel {
  readonly name: ChannelName = "sms";

  constructor(private readonly gateway = new LegacySmsGateway()) {}

  send(recipient: string, text: string, kind: NotificationKind): boolean {
    const payload = new TextEncoder().encode(text);
    const responseCode = this.gateway.sendSms(recipient, payload, PRIORITY_CODES[kind]);
    return responseCode === 200;
  }
}