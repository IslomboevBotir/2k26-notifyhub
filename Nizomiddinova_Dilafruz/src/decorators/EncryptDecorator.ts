import { MessageDecorator } from "./MessageDecorator.js";

export class EncryptDecorator extends MessageDecorator {
  getContent(): string {
    const plain = this.message.getContent();
    return Buffer.from(plain, "utf-8").toString("base64");
  }
}
