import { Channel } from "../channels/Channel.js";
import { ChannelFactory } from "../channels/ChannelFactory.js";
import { Notification } from "../notifications/Notification.js";
import { AlertNotification } from "../notifications/AlertNotification.js";
import { ReminderNotification } from "../notifications/ReminderNotification.js";
import { PromotionNotification } from "../notifications/PromotionNotification.js";

export class NotificationBuilder {
  private typeName = "alert";
  private channelName = "console";
  private messageText = "";

  type(value: "alert" | "reminder" | "promo"): this { this.typeName = value; return this; }
  channel(value: string): this { this.channelName = value; return this; }
  text(value: string): this { this.messageText = value; return this; }

  build(): Notification {
    const channel: Channel = ChannelFactory.create(this.channelName);
    switch (this.typeName) {
      case "reminder": return new ReminderNotification(channel, this.messageText);
      case "promo": return new PromotionNotification(channel, this.messageText);
      default: return new AlertNotification(channel, this.messageText);
    }
  }
}
