
import { Message } from "./Message.js";

export abstract class MessageDecorator implements Message {
  constructor(protected message: Message) {}

  getContent(): string {
    return this.message.getContent();
  }
}
