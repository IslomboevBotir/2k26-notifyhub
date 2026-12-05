import { Channel, NotificationType } from "../channels/Channel.js";

export abstract class Notification {
  constructor(protected channel: Channel, protected customText = "") {}

  abstract getType(): NotificationType;
  abstract getTemplatePrefix(): string;

  getMessage(): string {
    return this.customText || "Notification";
  }

  send(recipient: string): boolean {
    const decorated = `[${this.getTemplatePrefix()}] ${this.getMessage()}`;
    return this.channel.send(recipient, decorated, this.getType());
  }

  sendWithMessage(recipient: string, message: string): boolean {
    return this.channel.send(recipient, message, this.getType());
  }
}
