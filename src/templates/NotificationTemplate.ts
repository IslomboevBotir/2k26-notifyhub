import { NotificationType, Locale, ChannelName } from "../common";
import { DecoratorName } from "../decorators/MessageDecorators";

// Prototype: saqlangan shablon clone() orqali nusxalanadi, keyin faqat kerakli maydon o'zgaradi
export class NotificationTemplate {
    private name: string;
    private type: NotificationType;
    private locale: Locale;
    private channel: ChannelName;
    private recipientName: string;
    private text: string;
    private decorators: DecoratorName[];

    constructor(
        name: string,
        type: NotificationType,
        locale: Locale,
        channel: ChannelName,
        recipientName: string,
        text: string,
        decorators: DecoratorName[],
    ) {
        this.name = name;
        this.type = type;
        this.locale = locale;
        this.channel = channel;
        this.recipientName = recipientName;
        this.text = text;
        this.decorators = [...decorators];
    }

    clone(): NotificationTemplate {
        return new NotificationTemplate(
            this.name,
            this.type,
            this.locale,
            this.channel,
            this.recipientName,
            this.text,
            this.decorators,
        );
    }

    getName(): string {
        return this.name;
    }

    getType(): NotificationType {
        return this.type;
    }

    getLocale(): Locale {
        return this.locale;
    }

    getChannel(): ChannelName {
        return this.channel;
    }

    getRecipientName(): string {
        return this.recipientName;
    }

    getText(): string {
        return this.text;
    }

    getDecorators(): DecoratorName[] {
        return [...this.decorators];
    }

    setText(text: string): void {
        this.text = text;
    }

    setRecipientName(name: string): void {
        this.recipientName = name;
    }
}

export class TemplateStore {
    private templates = new Map<string, NotificationTemplate>();

    save(template: NotificationTemplate): void {
        this.templates.set(template.getName(), template);
    }

    get(name: string): NotificationTemplate | undefined {
        return this.templates.get(name)?.clone();
    }

    list(): string[] {
        return [...this.templates.keys()];
    }
}
