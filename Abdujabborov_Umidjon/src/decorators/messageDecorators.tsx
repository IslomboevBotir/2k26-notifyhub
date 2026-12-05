/**
 * @pattern Decorator (Structural Pattern)
 * @purpose Asosiy xabar matniga dinamik ravishda va istalgan ketma-ketlikda
 * qo'shimcha xususiyatlar (vaqt belgisi, imzo, shifrlash, shoshilinch belgi) qo'shadi.
 */

export interface MessageComponent {
  getContent(): string;
}

export class PlainMessage implements MessageComponent {
  constructor(private readonly text: string) {}

  public getContent(): string {
    return this.text;
  }
}

export abstract class MessageDecorator implements MessageComponent {
  constructor(protected readonly wrapped: MessageComponent) {}

  public abstract getContent(): string;
}

export class TimestampDecorator extends MessageDecorator {
  public getContent(): string {
    const now = new Date();
    const pad = (n: number): string => n.toString().padStart(2, "0");
    const formatted = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;
    return `${this.wrapped.getContent()} [${formatted}]`;
  }
}

export class SignatureDecorator extends MessageDecorator {
  constructor(wrapped: MessageComponent, private readonly signature: string = "— NotifyHub jamoasi") {
    super(wrapped);
  }

  public getContent(): string {
    return `${this.wrapped.getContent()} ${this.signature}`;
  }
}

export class EncryptDecorator extends MessageDecorator {
  public getContent(): string {
    const raw = this.wrapped.getContent();
    const encoded = Buffer.from(raw, "utf-8").toString("base64");
    return `[ENC:${encoded}]`;
  }
}

export class UrgentDecorator extends MessageDecorator {
  public getContent(): string {
    return `🔴 ${this.wrapped.getContent().toUpperCase()}`;
  }
}
