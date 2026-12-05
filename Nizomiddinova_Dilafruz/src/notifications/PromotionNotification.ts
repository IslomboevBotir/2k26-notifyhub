import { Channel } from "../channels/Channel.js";
import { Notification } from "./Notification.js";

/** Bridge concrete abstraction: Promo is independent of delivery channels. */
export class PromotionNotification extends Notification {
  constructor(channel: Channel, text = "") { super(channel, text); }
  getType(): "promo" { return "promo"; }
  getTemplatePrefix(): string { return "Aksiya"; }
}
