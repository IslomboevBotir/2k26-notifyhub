import { formatDate } from "../utils/date";

/*
 * Decorator patterni
 *
 * Xabar ustiga istalgan tartibda va istalgancha o'ram qoyish mumkin:
 *   new SignatureDecorator(new TimestampDecorator(new TextMessage("Dars ko'chirildi")))
 * Notification klassiga withTimestamp, encrypt kabi flaglar qo'shishdan ko'ra yaxshiroq,
 * chunki har bir qo'shimcha alohida klass va ularni xohlagancha kombinatsiya qilsa bo'ladi
 * (masalan 2 marta shifrlash ham mumkin).
 */

export interface Message {
    getText(): string;
}

export class TextMessage implements Message {
    constructor(private readonly text: string) {}

    getText(): string {
        return this.text;
    }
}

abstract class MessageDecorator implements Message {
    constructor(protected readonly inner: Message) {}
    abstract getText(): string;
}

// oxiriga sana va vaqt qo'shadi: [07.11.2026 15:30]
export class TimestampDecorator extends MessageDecorator {
    constructor(inner: Message, private readonly date: Date = new Date()) {
        super(inner);
    }

    getText(): string {
        return `${this.inner.getText()} [${formatDate(this.date)}]`;
    }
}

export class SignatureDecorator extends MessageDecorator {
    constructor(inner: Message, private readonly signature = "— NotifyHub jamoasi") {
        super(inner);
    }

    getText(): string {
        return `${this.inner.getText()} ${this.signature}`;
    }
}

// Sezar shifri, lotin va kirill harflari 3 ta surilib ketadi.. Qolgan belgilar (raqam, emoji) o'zgarmaydi
export class EncryptDecorator extends MessageDecorator {
    constructor(inner: Message, private readonly shift = 3) {
        super(inner);
    }

    getText(): string {
        return [...this.inner.getText()].map(ch => this.shiftChar(ch)).join("");
    }

    private shiftChar(ch: string): string {
        const alphabets: Array<[string, string]> = [
            ["a", "z"],
            ["A", "Z"],
            ["а", "я"],
            ["А", "Я"],
        ];
        const code = ch.charCodeAt(0);
        for (const [from, to] of alphabets) {
            const start = from.charCodeAt(0);
            const size = to.charCodeAt(0) - start + 1;
            if (code >= start && code < start + size) {
                return String.fromCharCode(start + ((code - start + this.shift) % size));
            }
        }
        return ch;
    }
}

export class UrgentDecorator extends MessageDecorator {
    getText(): string {
        return `🔴 ${this.inner.getText().toUpperCase()}`;
    }
}


export type Extra = "timestamp" | "signature" | "encrypt" | "urgent";
export const EXTRAS: Extra[] = ["timestamp", "signature", "encrypt", "urgent"];

// "timestamp, signature" -> ["timestamp", "signature"], notogrilarini alohida qaytaradi
export function parseExtras(input: string): { extras: Extra[]; unknown: string[] } {
    const extras: Extra[] = [];
    const unknown: string[] = [];
    input.split(/[,\s]+/)
        .map(s => s.trim().toLowerCase())
        .filter(s => s.length > 0)
        .forEach(s => {
            if ((EXTRAS as string[]).includes(s)) extras.push(s as Extra);
            else unknown.push(s);
        });
    return { extras, unknown };
}

// ro'yxatdagi tartibda o'ramlarni birin-ketin qo'yib chiqadi
export function applyExtras(message: Message, extras: Extra[], signature: string): Message {
    let result = message;
    for (const extra of extras) {
        switch (extra) {
            case "timestamp":
                result = new TimestampDecorator(result);
                break;
            case "signature":
                result = new SignatureDecorator(result, signature);
                break;
            case "encrypt":
                result = new EncryptDecorator(result);
                break;
            case "urgent":
                result = new UrgentDecorator(result);
                break;
        }
    }
    return result;
}
