
import { MessageDecorator } from "./MessageDecorator.js";

export class TimestampDecorator extends MessageDecorator {
  getContent(): string {
    const timestamp = new Date().toLocaleString();

    return `${this.message.getContent()}\nTime: ${timestamp}`;
  }
}
