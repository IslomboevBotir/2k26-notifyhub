import { ChannelFactory } from "../channels/ChannelFactory";
import { createNotification } from "../notifications/Notification";
import { renderByLocale } from "../locales/LocaleFactory";
import { applyDecorators } from "../decorators/MessageDecorators";
import { NotificationHistory } from "./NotificationHistory";
import { SendRequest } from "./NotificationBuilder";
import { NotificationTemplate, TemplateStore } from "../templates/NotificationTemplate";

// Facade: Bridge/Abstract Factory/Decorator/Adapter/Singleton/Factory Method/Prototype
// patternlarini birlashtirib, chaqiruvchiga oddiy metodlar taqdim etadi
export class NotifyHub {
    private history = NotificationHistory.getInstance();
    private templates = new TemplateStore();

    async send(request: SendRequest): Promise<{ sent: number; total: number }> {
        const channel = ChannelFactory.create(request.channel);
        const notification = createNotification(request.type, channel);
        const rendered = renderByLocale(request.locale, request.type, request.text);
        const finalText = applyDecorators(rendered, request.decorators);

        const addresses = request.recipient.getAddresses();
        let sent = 0;
        for (const address of addresses) {
            const ok = await notification.send(address, finalText);
            this.history.add({
                type: request.type,
                channel: request.channel,
                locale: request.locale,
                recipient: address,
                text: finalText,
                success: ok,
            });
            if (ok) sent++;
        }
        return { sent, total: addresses.length };
    }

    showHistory() {
        return this.history.getAll();
    }

    showStats() {
        return this.history.getStats();
    }

    saveTemplate(template: NotificationTemplate): void {
        this.templates.save(template);
    }

    listTemplates(): string[] {
        return this.templates.list();
    }

    getTemplate(name: string): NotificationTemplate | undefined {
        return this.templates.get(name);
    }
}
