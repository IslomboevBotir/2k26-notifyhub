import { NotificationBuilder } from "./builder";
import { NotificationHistory } from "./history";
import { ChannelFactory } from "../channels/factory";
import { LOCALES } from "../locales/factories";
import { KINDS } from "../notifications/kind";
import { SendReport } from "../notifications/base";
import { Extra } from "../decorators/message_decorators";
import { RecipientDirectory, createDefaultDirectory } from "../recipients/recipients";
import { BroadcastTemplate, TemplateStore, createDefaultTemplates } from "../templates/broadcast";
import { formatDate } from "../utils/date";

export interface SendRequest {
    type: string;
    locale: string;
    channel: string;
    recipient: string;
    text: string;
    extras: Extra[];
}

/**
 * Facade (bonus)
 *
 * main.ts faqat shu klass bilan ishlaydi. Builder, fabrikalar, tarix (singleton),
 * qabul qiluvchilar katalogi va shablonlar - hammasi shu klass ortida yashiringan.
 * Menyu tomonda send(), showHistory(), showStats() kabi oddiy metodlar qoladi.
 */
export class NotifyHub {
    private readonly history = NotificationHistory.getInstance();
    private readonly directory: RecipientDirectory = createDefaultDirectory();
    private readonly templates: TemplateStore = createDefaultTemplates();

    send(req: SendRequest): SendReport {
        const recipient = this.directory.find(req.recipient);
        if (!recipient) throw new Error(`"${req.recipient}" degan qabul qiluvchi topilmadi`);

        return new NotificationBuilder()
            .type(req.type)
            .locale(req.locale)
            .channel(req.channel)
            .to(recipient)
            .text(req.text)
            .extras(req.extras)
            .build()
            .send();
    }

    // shablondan nusxa olib, kerak bo'lsa matn yoki qabul qiluvchini almashtirib yuboradi
    sendFromTemplate(title: string, changes: { text?: string; recipient?: string } = {}): SendReport {
        const copy = this.templates.get(title);
        if (!copy) throw new Error(`"${title}" shabloni yo'q`);

        if (changes.text) copy.text = changes.text;
        if (changes.recipient) copy.recipient = changes.recipient;

        return this.send({
            type: copy.type,
            locale: copy.locale,
            channel: copy.channel,
            recipient: copy.recipient,
            text: copy.text,
            extras: copy.extras,
        });
    }

    saveTemplate(title: string, req: SendRequest): void {
        this.templates.add(new BroadcastTemplate(
            title, req.type, req.locale, req.channel, req.recipient, req.text, req.extras
        ));
    }

    listTemplates(): BroadcastTemplate[] {
        return this.templates.list();
    }

    showHistory(): void {
        const records = this.history.all();
        if (records.length === 0) {
            console.log("Tarix bo'sh, hali hech narsa yuborilmagan.");
            return;
        }
        records.forEach((r, i) => {
            const mark = r.success ? "✅" : "❌";
            console.log(`${i + 1}. ${mark} ${formatDate(r.time)} | ${r.channel} | ${r.kind} | ${r.locale} | ${r.recipient}`);
            console.log(`     ${r.text}`);
        });
    }

    showStats(): void {
		const s = this.history.stats()
        console.log(`Jami yuborilgan: ${s.total}`);
        console.log("  " + this.channels().map(c => `${c}: ${s.byChannel[c] ?? 0}`).join(" | "));
        console.log("  " + KINDS.map(k => `${k}: ${s.byKind[k] ?? 0}`).join(" | "));
        console.log(`  Xatolar: ${s.failed}`);
    }

    showRecipients(): void {
        this.directory.print().forEach(line => console.log(line));
    }

    hasRecipient(name: string): boolean {
        return this.directory.find(name) !== undefined;
    }

    recipientNames(): string[] {
        return this.directory.names();
    }

    types(): string[] { return [...KINDS] }
    locales(): string[] { return [...LOCALES]; }
    channels(): string[] { return ChannelFactory.available(); }
}
