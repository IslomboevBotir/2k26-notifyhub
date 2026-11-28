import { formatDate } from "../core/formatDate";
import type { Message } from "./Message";

export const DECORATOR_NAMES = ["timestamp", "signature", "encrypt", "urgent"] as const;
export type DecoratorName = (typeof DECORATOR_NAMES)[number];

/** DECORATOR: bazaviy o'ram. Ichida boshqa Message saqlaydi. */
export abstract class MessageDecorator implements Message {
  constructor(protected readonly inner: Message) {}

  abstract getText(): string;
}

export class TimestampDecorator extends MessageDecorator {
  constructor(
    inner: Message,
    private readonly now: () => Date = () => new Date(),
  ) {
    super(inner);
  }

  getText(): string {
    return `${this.inner.getText()} [${formatDate(this.now())}]`;
  }
}

export class SignatureDecorator extends MessageDecorator {
  getText(): string {
    return `${this.inner.getText()} — NotifyHub jamoasi`;
  }
}

/** Base64 haqiqiy shifrlash EMAS (kodlash), topshiriq ruxsat bergani uchun ishlatildi. */
export class EncryptDecorator extends MessageDecorator {
  getText(): string {
    const bytes = new TextEncoder().encode(this.inner.getText());
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
}

export class UrgentDecorator extends MessageDecorator {
  getText(): string {
    return `${this.inner.getText().toUpperCase()}`;
  }
}

/** Nomi bo'yicha dekorator qo'llaydi. */
export function decorate(message: Message, name: DecoratorName): Message {
  switch (name) {
    case "timestamp":
      return new TimestampDecorator(message);
    case "signature":
      return new SignatureDecorator(message);
    case "encrypt":
      return new EncryptDecorator(message);
    case "urgent":
      return new UrgentDecorator(message);
  }
}