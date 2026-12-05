
import { Message } from "./Message.js";

export class SimpleMessage implements Message {
  constructor(private content: string) {}

  getContent(): string {
    return this.content;
  }
}
