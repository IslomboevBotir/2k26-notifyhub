import { Message } from "./Message.js";
import { MessageDecorator } from "./MessageDecorator.js";

export class PriorityDecorator extends MessageDecorator {
  constructor(
    message: Message,
    private priority: "LOW" | "MEDIUM" | "HIGH"
  ) {
    super(message);
  }

  getContent(): string {
    return `[${this.priority} PRIORITY]\n${this.message.getContent()}`;
  }
}
