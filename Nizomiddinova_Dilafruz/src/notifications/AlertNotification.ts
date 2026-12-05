import { Channel } from "../channels/Channel.js";
import { Notification } from "./Notification.js";

export class AlertNotification extends Notification {
  constructor(channel: Channel, text = "") { super(channel, text); }
  getType(): "alert" { return "alert"; }
  getTemplatePrefix(): string { return "Ogohlantirish"; }
}
