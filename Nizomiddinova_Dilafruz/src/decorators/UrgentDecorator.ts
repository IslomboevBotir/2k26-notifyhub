import { MessageDecorator } from "./MessageDecorator.js";


export class UrgentDecorator extends MessageDecorator {
  getContent(): string {
    return `🔴 ${this.message.getContent().toUpperCase()}`;
  }
}
