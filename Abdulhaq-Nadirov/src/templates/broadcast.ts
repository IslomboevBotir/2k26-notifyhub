import { Extra } from "../decorators/message_decorators";

/**
 * Prototype (bonus)
 *
 * Saqlangan tarqatma shablonlari, masalan "Haftalik eslatma".
 * Har safar hamma parametrni qaytadan kiritmaslik uchun tayyor shablon clone() qilinadi
 * va nusxada faqat matn yoki qabul qiluvchi o'zgartiriladi. Asl shablon buzilmaydi.
 */
export class BroadcastTemplate {
    constructor(
        public title: string,
        public type: string,
        public locale: string,
        public channel: string,
        public recipient: string,
        public text: string,
        public extras: Extra[] = []
    ) {}

    clone(): BroadcastTemplate {
        // extras massiv, uni ham nusxalash kerak aks holda ikkala obyekt bitta massivni ishlatadi
        return new BroadcastTemplate(
            this.title, this.type, this.locale, this.channel,
            this.recipient, this.text, [...this.extras]
        );
    }
}

export class TemplateStore {
    private items = new Map<string, BroadcastTemplate>();

    add(template: BroadcastTemplate): void {
        this.items.set(template.title.toLowerCase(), template.clone());
    }

    // tashqariga doim nusxa beriladi
    get(title: string): BroadcastTemplate | undefined {
        return this.items.get(title.toLowerCase())?.clone();
    }

    list(): BroadcastTemplate[] {
        return [...this.items.values()].map(t => t.clone());
    }
}

export function createDefaultTemplates(): TemplateStore {
    const store = new TemplateStore();
    store.add(new BroadcastTemplate(
        "Haftalik eslatma", "reminder", "uz", "telegram", "3-kurs",
        "Juma kuni soat 14:00 da kurator soati bo'ladi", ["timestamp", "signature"]
    ));
    store.add(new BroadcastTemplate(
        "Server nosozligi", "alert", "ru", "console", "O'qituvchilar",
        "Сервер портала временно не работает", ["urgent", "timestamp"]
    ));
    store.add(new BroadcastTemplate(
        "Chegirma", "promo", "en", "sms", "Hammasi",
        "20% off all courses this week", ["signature"]
    ));
    store.add(new BroadcastTemplate(
        "Maxfiy xabar", "alert", "uz", "file", "O'qituvchilar",
        "Imtihon savollari yangilandi", ["encrypt"]
    ));
    return store;
}
