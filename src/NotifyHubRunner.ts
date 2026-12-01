import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { NotifyHub } from "./core/NotifyHub";
import { NotificationBuilder } from "./core/NotificationBuilder";
import { SEED_RECIPIENTS } from "./recipients/SeedRecipients";
import { NotificationTemplate } from "./templates/NotificationTemplate";
import { NotificationType, Locale, ChannelName } from "./common";
import { DecoratorName } from "./decorators/MessageDecorators";

const rl = createInterface({ input: stdin, output: stdout });
const hub = new NotifyHub();

async function ask(question: string): Promise<string> {
    return (await rl.question(question)).trim();
}

function parseDecorators(raw: string): DecoratorName[] {
    const valid: DecoratorName[] = ["timestamp", "signature", "encrypt", "urgent"];
    return raw
        .split(",")
        .map(s => s.trim().toLowerCase())
        .filter((s): s is DecoratorName => (valid as string[]).includes(s));
}

function applyDecoratorChoices(builder: NotificationBuilder, decorators: DecoratorName[]): void {
    for (const d of decorators) {
        if (d === "timestamp") builder.withTimestamp();
        else if (d === "signature") builder.withSignature();
        else if (d === "encrypt") builder.withEncrypt();
        else if (d === "urgent") builder.withUrgent();
    }
}

async function handleSend(): Promise<void> {
    const type = (await ask("Tur (alert / reminder / promo): ")) as NotificationType;
    const locale = (await ask("Til (uz / ru / en): ")) as Locale;
    const channel = (await ask("Kanal (console / file / telegram / sms): ")) as ChannelName;
    const recipientName = await ask("Qabul qiluvchi (ism yoki guruh): ");
    const text = await ask("Matn: ");
    const decoratorsRaw = await ask("Qo'shimchalar (timestamp, signature, encrypt, urgent): ");

    const recipient = SEED_RECIPIENTS.get(recipientName);
    if (!recipient) {
        console.log(`❌ Qabul qiluvchi topilmadi: ${recipientName}`);
        console.log(`   Mavjud qabul qiluvchilar: ${[...SEED_RECIPIENTS.keys()].join(", ")}`);
        return;
    }

    const builder = new NotificationBuilder().type(type).locale(locale).channel(channel).to(recipient).text(text);
    applyDecoratorChoices(builder, parseDecorators(decoratorsRaw));

    const result = await hub.send(builder.build());
    console.log(`✅ Yuborildi: ${result.sent} tadan ${result.total} tasi`);
}

function handleHistory(): void {
    const records = hub.showHistory();
    if (records.length === 0) {
        console.log("Tarix bo'sh.");
        return;
    }
    for (const r of records) {
        const time = r.timestamp.toLocaleString("uz-UZ");
        console.log(`#${r.id} [${time}] ${r.channel} | ${r.type} → ${r.recipient} | ${r.success ? "✅" : "❌"}`);
    }
}

function handleStats(): void {
    const stats = hub.showStats();
    console.log(`Jami yuborilgan: ${stats.total}`);
    console.log("  " + (Object.entries(stats.byChannel).map(([k, v]) => `${k}: ${v}`).join(" | ") || "—"));
    console.log("  " + (Object.entries(stats.byType).map(([k, v]) => `${k}: ${v}`).join(" | ") || "—"));
    console.log(`  Xatolar: ${stats.failed}`);
}

async function handleTemplates(): Promise<void> {
    console.log("  1. Shablonlar ro'yxati");
    console.log("  2. Yangi shablon saqlash");
    console.log("  3. Shablondan yuborish");
    const choice = await ask("  > ");

    if (choice === "1") {
        const names = hub.listTemplates();
        console.log(names.length ? names.join(", ") : "Shablonlar yo'q.");
    } else if (choice === "2") {
        const name = await ask("Shablon nomi: ");
        const type = (await ask("Tur (alert / reminder / promo): ")) as NotificationType;
        const locale = (await ask("Til (uz / ru / en): ")) as Locale;
        const channel = (await ask("Kanal (console / file / telegram / sms): ")) as ChannelName;
        const recipientName = await ask("Qabul qiluvchi (ism yoki guruh): ");
        const text = await ask("Matn: ");
        const decorators = parseDecorators(await ask("Qo'shimchalar (timestamp, signature, encrypt, urgent): "));
        hub.saveTemplate(new NotificationTemplate(name, type, locale, channel, recipientName, text, decorators));
        console.log(`✅ Shablon saqlandi: ${name}`);
    } else if (choice === "3") {
        const name = await ask("Shablon nomi: ");
        const template = hub.getTemplate(name);
        if (!template) {
            console.log("❌ Shablon topilmadi");
            return;
        }
        const overrideText = await ask(`Matn (bo'sh qoldirsa "${template.getText()}" ishlatiladi): `);
        if (overrideText) template.setText(overrideText);

        const recipient = SEED_RECIPIENTS.get(template.getRecipientName());
        if (!recipient) {
            console.log("❌ Qabul qiluvchi topilmadi");
            return;
        }

        const builder = new NotificationBuilder()
            .type(template.getType())
            .locale(template.getLocale())
            .channel(template.getChannel())
            .to(recipient)
            .text(template.getText());
        applyDecoratorChoices(builder, template.getDecorators());

        const result = await hub.send(builder.build());
        console.log(`✅ Yuborildi: ${result.sent} tadan ${result.total} tasi`);
    } else {
        console.log("Noma'lum buyruq");
    }
}

// Runner: konsol menyusi, hamma patternlar NotifyHub (Facade) orqali ishga tushadi
export class NotifyHubRunner {
    static async main(): Promise<void> {
        console.log("========= NotifyHub =========");
        let running = true;
        while (running) {
            console.log("1. Bildirishnoma yuborish");
            console.log("2. Tarix");
            console.log("3. Statistika");
            console.log("4. Tarqatma shablonlari");
            console.log("0. Chiqish");
            const choice = await ask("> ");

            try {
                if (choice === "1") await handleSend();
                else if (choice === "2") handleHistory();
                else if (choice === "3") handleStats();
                else if (choice === "4") await handleTemplates();
                else if (choice === "0") running = false;
                else console.log("Noma'lum buyruq");
            } catch (err) {
                console.log(`❌ Xato: ${(err as Error).message}`);
            }
        }
        rl.close();
    }
}

NotifyHubRunner.main();
