import { Channel } from "../channels/Channel.js";
import { Notification } from "./Notification.js";

/** Bridge concrete abstraction: Reminder is independent of delivery channels. */
export class ReminderNotification extends Notification {
  constructor(channel: Channel, text = "") { super(channel, text); }
  getType(): "reminder" { return "reminder"; }
  getTemplatePrefix(): string { return "Eslatma"; }
}
