
import { MessageDecorator } from "./MessageDecorator.js";

export class SignatureDecorator extends MessageDecorator {
  getContent(): string {
    return `${this.message.getContent()}\n— NotifyHub Team`;
  }
}
