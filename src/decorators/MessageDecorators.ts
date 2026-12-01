export interface MessageComponent {
    getText(): string;
}

export class PlainMessage implements MessageComponent {
    private text: string;

    constructor(text: string) {
        this.text = text;
    }

    getText(): string {
        return this.text;
    }
}

// Decorator: xabarni istalgan tartibda, istalgan miqdorda o'raydi
abstract class MessageDecorator implements MessageComponent {
    constructor(protected wrapped: MessageComponent) {
    }

    abstract getText(): string;
}

export class TimestampDecorator extends MessageDecorator {
    getText(): string {
        const stamp = new Date().toLocaleString("uz-UZ", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
        return `${this.wrapped.getText()} [${stamp}]`;
    }
}

export class SignatureDecorator extends MessageDecorator {
    getText(): string {
        return `${this.wrapped.getText()} — NotifyHub jamoasi`;
    }
}

export class EncryptDecorator extends MessageDecorator {
    getText(): string {
        return Buffer.from(this.wrapped.getText(), "utf-8").toString("base64");
    }
}

export class UrgentDecorator extends MessageDecorator {
    getText(): string {
        return `🔴 ${this.wrapped.getText().toUpperCase()}`;
    }
}

export type DecoratorName = "timestamp" | "signature" | "encrypt" | "urgent";

export function applyDecorators(text: string, names: DecoratorName[]): string {
    let component: MessageComponent = new PlainMessage(text);
    for (const name of names) {
        switch (name) {
            case "timestamp":
                component = new TimestampDecorator(component);
                break;
            case "signature":
                component = new SignatureDecorator(component);
                break;
            case "encrypt":
                component = new EncryptDecorator(component);
                break;
            case "urgent":
                component = new UrgentDecorator(component);
                break;
        }
    }
    return component.getText();
}
