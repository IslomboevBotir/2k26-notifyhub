export interface Message {
    render(): string;
}

export class BasicMessage implements Message {
    constructor(private text: string) {}

    render(): string {
        return this.text;
    }
}

// Decorator: asosiy xabarga qo'shimcha imkoniyatlar qo'shadi
export abstract class MessageDecorator implements Message {
    constructor(protected message: Message) {}

    abstract render(): string;
}

export class TimestampDecorator extends MessageDecorator {
    render(): string {
        const time = new Date().toLocaleString("uz-UZ");

        return `${this.message.render()} [${time}]`;
    }
}

export class SignatureDecorator extends MessageDecorator {
    render(): string {
        return `${this.message.render()} — NotifyHub jamoasi`;
    }
}

export class EncryptDecorator extends MessageDecorator {
    render(): string {
        return Buffer.from(
            this.message.render(),
            "utf8"
        ).toString("base64");
    }
}

export class UrgentDecorator extends MessageDecorator {
    render(): string {
        return `🔴 ${this.message.render().toUpperCase()}`;
    }
}