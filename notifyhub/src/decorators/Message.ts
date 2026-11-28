/** DECORATOR: umumiy interfeys. Oddiy xabar ham, o'ralgan xabar ham shuni bajaradi. */
export interface Message {
  getText(): string;
}

/** O'ralmagan asl xabar. */
export class PlainMessage implements Message {
  constructor(private readonly text: string) {}

  getText(): string {
    return this.text;
  }
}