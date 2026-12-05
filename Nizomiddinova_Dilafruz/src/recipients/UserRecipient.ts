import { Channel } from "../channels/Channel.js";
import { RecipientComponent } from "./RecipientComponent.js";

export class UserRecipient implements RecipientComponent {
  constructor(
    private name: string,
    private contact: string,
    private channel: Channel
  ) {}

  getName(): string {
    return this.name;
  }

  getContact(): string {
    return this.contact;
  }

  send(message: string): void {
    console.log(`\nSending to ${this.name}...`);
    this.channel.send(this.contact, message);
  }
}
