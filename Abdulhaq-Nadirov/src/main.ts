import * as readline from "readline";
import { NotifyHub, SendRequest } from "./core/hub";
import { SendReport } from "./notifications/base";
import { EXTRAS, parseExtras } from "./decorators/message_decorators";

// stdin yopilsa (Ctrl+D yoki fayldan berilgan input tugasa) shu xato otiladi
class InputClosed extends Error {}

/*
 * readline ni o'zim o'radim. rl.question() fayldan pipe qilinganda qatorlarni yo'qotib qo'yadi,
 * shuning uchun kelgan qatorlar navbatga yig'iladi va ask() ularni bittalab oladi.
 */
class Prompt {
    private rl: readline.Interface;
    private queue: string[] = [];
    private waiter: ((line: string | null) => void) | null = null;
    private closed = false;
    private readonly echo = !process.stdin.isTTY;

    constructor() {
        this.rl = readline.createInterface({ input: process.stdin, output: process.stdout });

        this.rl.on("line", line => {
            if (this.waiter) {
                const w = this.waiter;
                this.waiter = null;
                w(line);
            } else {
                this.queue.push(line);
            }
        });

        this.rl.on("close", () => {
            this.closed = true;
            if (this.waiter) {
                this.waiter(null);
                this.waiter = null;
            }
        });
    }

    async ask(question: string): Promise<string> {
        if (this.closed) {
            process.stdout.write(question);
        } else {
            this.rl.setPrompt(question);
            this.rl.prompt();
        }

        let answer: string | null;
        if (this.queue.length > 0) answer = this.queue.shift()!;
        else if (this.closed) answer = null;
        else answer = await new Promise<string | null>(resolve => (this.waiter = resolve));

        if (answer === null) throw new InputClosed();
        if (this.echo) process.stdout.write(answer + "\n");
        return answer.trim();
    }

    close(): void {
        if (!this.closed) this.rl.close();
    }
}

const hub = new NotifyHub();

const input = new Prompt();

async function askChoice(label: string, options: string[]): Promise<string> {
    while (true) {
        const answer = (await input.ask(`${label} (${options.join(" / ")}): `)).toLowerCase();
        if (options.includes(answer)) return answer;
        console.log("  Noto'g'ri qiymat, qaytadan kiriting");
    }
}

async function askRecipient(label: string): Promise<string> {
    while (true) {
        const name = await input.ask(label);
        if (hub.hasRecipient(name)) return name;
        console.log("  Topilmadi. Mavjudlari: " + hub.recipientNames().join(", "));
    }
}

function printReport(report: SendReport): void {
    const ok = report.delivered === report.total;
    console.log(`${ok ? "✅" : "⚠️"} Yuborildi: ${report.total} tadan ${report.delivered} tasi`);
}

async function sendFlow(): Promise<void> {
    const type = await askChoice("Tur", hub.types());
    const locale = await askChoice("Til", hub.locales());
    const channel = await askChoice("Kanal", hub.channels());
    const recipient = await askRecipient("Qabul qiluvchi (ism yoki guruh): ");

    let text = await input.ask("Matn: ");
    while (!text) {
        console.log("  Matn bo'sh bo'lmasligi kerak");
        text = await input.ask("Matn: ");
    }

    const { extras, unknown } = parseExtras(await input.ask(`Qo'shimchalar (${EXTRAS.join(", ")}): `));
    if (unknown.length) console.log(`  E'tiborga olinmadi: ${unknown.join(", ")}`);

    const req: SendRequest = { type, locale, channel, recipient, text, extras };
    console.log();
    printReport(hub.send(req));

    const save = (await input.ask("Shablon sifatida saqlansinmi? (ha/yo'q): ")).toLowerCase();
    if (save === "ha" || save === "h") {
        const title = await input.ask("Shablon nomi: ");
        if (title) {
            hub.saveTemplate(title, req);
            console.log(`"${title}" saqlandi`);
        }
    }
}

async function templatesFlow(): Promise<void> {
    const list = hub.listTemplates();
    console.log("Saqlangan tarqatmalar:");
    list.forEach((t, i) => {
        const extras = t.extras.length ? ` +${t.extras.join(",")}` : "";
        console.log(`  ${i + 1}. ${t.title}  [${t.type}/${t.locale}/${t.channel} → ${t.recipient}${extras}]`);
        console.log(`       "${t.text}"`);
    });
    console.log("  0. Orqaga");

    const n = Number(await input.ask("> "));
    if (!Number.isInteger(n) || n < 1 || n > list.length) return;
    const chosen = list[n - 1];

    const text = await input.ask("Yangi matn (Enter - o'zgarmaydi): ");
    let recipient = await input.ask("Yangi qabul qiluvchi (Enter - o'zgarmaydi): ");
    if (recipient && !hub.hasRecipient(recipient)) {
        console.log(`  "${recipient}" topilmadi, shablondagi qabul qiluvchi qoldi`);
        recipient = "";
    }

    console.log();
    printReport(hub.sendFromTemplate(chosen.title, { text: text || undefined, recipient: recipient || undefined }));
}

function printMenu(): void {
    console.log("========= NotifyHub =========");
    console.log("1. Bildirishnoma yuborish");
    console.log("2. Tarix");
    console.log("3. Statistika");
    console.log("4. Tarqatma shablonlari");
	console.log("5. Qabul qiluvchilar");
	console.log('0. Chiqish')
}

async function main(): Promise<void> {
    try {
        while (true) {
            printMenu();
            const choice = await input.ask("> ");
            try {
                switch (choice) {
                    case "1": await sendFlow(); break;
                    case "2": hub.showHistory(); break;
                    case "3": hub.showStats(); break;
                    case "4": await templatesFlow(); break;
                    case "5": hub.showRecipients(); break;
                    case "0":
                        console.log("Xayr!");
                        return;
                    default:
                        console.log("Bunday punkt yo'q");
                }
            } catch (e) {
                if (e instanceof InputClosed) throw e;
                console.log("Xato: " + (e as Error).message);
            }
            console.log();
        }
    } catch (e) {
        if (!(e instanceof InputClosed)) throw e;
        console.log();
    } finally {
        input.close();
    }
}

main();
