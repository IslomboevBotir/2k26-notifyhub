/*
 * Abstract Factory
 *
 * Har bir fabrika BITTA til uchun bir-biriga mos shablonlar oilasini yaratadi:
 * alert, reminder va promo shablonlari + imzo matni.
 * Bildirishnoma bitta fabrika oladi va hamma narsani shundan so'raydi, shuning uchun
 * bitta xabarda o'zbekcha sarlavha bilan ruscha imzo aralashib ketishi mumkin emas.
 */

export interface MessageTemplate {
    render(text: string): string;
}

export interface LocaleFactory {
    readonly code: string;
    createAlertTemplate(): MessageTemplate;
    createReminderTemplate(): MessageTemplate;
    createPromoTemplate(): MessageTemplate;
    signature(): string;
}

// ---- o'zbekcha ----
class UzAlertTemplate implements MessageTemplate {
    render(text: string) { return `⚠️ DIQQAT: ${text}`; }
}
class UzReminderTemplate implements MessageTemplate {
    render(text: string) { return `Eslatma: ${text}`; }
}
class UzPromoTemplate implements MessageTemplate {
    render(text: string) { return `🎁 Aksiya: ${text}`; }
}

// ---- ruscha ----
class RuAlertTemplate implements MessageTemplate {
    render(text: string) { return `⚠️ ВНИМАНИЕ: ${text}`; }
}
class RuReminderTemplate implements MessageTemplate {
    render(text: string) { return `Напоминание: ${text}`; }
}
class RuPromoTemplate implements MessageTemplate {
    render(text: string) { return `🎁 Акция: ${text}`; }
}

// ---- inglizcha ----
class EnAlertTemplate implements MessageTemplate {
    render(text: string) { return `⚠️ ATTENTION: ${text}`; }
}
class EnReminderTemplate implements MessageTemplate {
    render(text: string) { return `Reminder: ${text}`; }
}
class EnPromoTemplate implements MessageTemplate {
    render(text: string) { return `🎁 Promo: ${text}`; }
}


export class UzFactory implements LocaleFactory {
    readonly code = "uz";
    createAlertTemplate() { return new UzAlertTemplate(); }
    createReminderTemplate() { return new UzReminderTemplate(); }
    createPromoTemplate() { return new UzPromoTemplate(); }
    signature() { return "— NotifyHub jamoasi"; }
}

export class RuFactory implements LocaleFactory {
    readonly code = "ru";
    createAlertTemplate() { return new RuAlertTemplate(); }
    createReminderTemplate() { return new RuReminderTemplate(); }
    createPromoTemplate() { return new RuPromoTemplate(); }
    signature() { return "— Команда NotifyHub"; }
}

export class EnFactory implements LocaleFactory {
    readonly code = "en";
    createAlertTemplate() { return new EnAlertTemplate(); }
    createReminderTemplate() { return new EnReminderTemplate(); }
    createPromoTemplate() { return new EnPromoTemplate(); }
    signature() { return "— NotifyHub team"; }
}

const factories: Record<string, () => LocaleFactory> = {
    uz: () => new UzFactory(),
    ru: () => new RuFactory(),
    en: () => new EnFactory(),
};

export const LOCALES = Object.keys(factories);

export function getLocaleFactory(code: string): LocaleFactory {
    const make = factories[code.trim().toLowerCase()];
    if (!make) throw new Error(`Bunday til yo'q: "${code}" (uz / ru / en)`);
    return make();
}
