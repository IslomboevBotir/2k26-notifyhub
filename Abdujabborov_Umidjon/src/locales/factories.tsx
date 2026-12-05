/**
 * @pattern Abstract Factory (Creational Pattern)
 * @purpose Tanlangan til (uz, ru, en) uchun o'zaro mos shablonlar oilasini
 * (AlertTemplate, ReminderTemplate, PromoTemplate) yaratadi.
 * Bitta xabarda turli tillar aralashib ketishining oldini oladi.
 */

export interface MessageTemplate {
  render(text: string): string;
}

export interface LocaleFactory {
  readonly localeCode: "uz" | "ru" | "en";
  createAlertTemplate(): MessageTemplate;
  createReminderTemplate(): MessageTemplate;
  createPromoTemplate(): MessageTemplate;
}

// --- O'zbek tili shablonlari ---
class UzAlertTemplate implements MessageTemplate {
  public render(text: string): string {
    return `⚠️ DIQQAT: ${text}`;
  }
}

class UzReminderTemplate implements MessageTemplate {
  public render(text: string): string {
    return `⏰ Eslatma: ${text}`;
  }
}

class UzPromoTemplate implements MessageTemplate {
  public render(text: string): string {
    return `🎁 Maxsus taklif: ${text}`;
  }
}

export class UzFactory implements LocaleFactory {
  public readonly localeCode = "uz" as const;
  public createAlertTemplate(): MessageTemplate {
    return new UzAlertTemplate();
  }
  public createReminderTemplate(): MessageTemplate {
    return new UzReminderTemplate();
  }
  public createPromoTemplate(): MessageTemplate {
    return new UzPromoTemplate();
  }
}

// --- Rus tili shablonlari ---
class RuAlertTemplate implements MessageTemplate {
  public render(text: string): string {
    return `⚠️ ВНИМАНИЕ: ${text}`;
  }
}

class RuReminderTemplate implements MessageTemplate {
  public render(text: string): string {
    return `⏰ Напоминание: ${text}`;
  }
}

class RuPromoTemplate implements MessageTemplate {
  public render(text: string): string {
    return `🎁 Спецпредложение: ${text}`;
  }
}

export class RuFactory implements LocaleFactory {
  public readonly localeCode = "ru" as const;
  public createAlertTemplate(): MessageTemplate {
    return new RuAlertTemplate();
  }
  public createReminderTemplate(): MessageTemplate {
    return new RuReminderTemplate();
  }
  public createPromoTemplate(): MessageTemplate {
    return new RuPromoTemplate();
  }
}

// --- Ingliz tili shablonlari ---
class EnAlertTemplate implements MessageTemplate {
  public render(text: string): string {
    return `⚠️ ALERT: ${text}`;
  }
}

class EnReminderTemplate implements MessageTemplate {
  public render(text: string): string {
    return `⏰ Reminder: ${text}`;
  }
}

class EnPromoTemplate implements MessageTemplate {
    public render(text: string): string {
    return `🎁 Special Offer: ${text}`;
  }
}

export class EnFactory implements LocaleFactory {
  public readonly localeCode = "en" as const;
  public createAlertTemplate(): MessageTemplate {
    return new EnAlertTemplate();
  }
  public createReminderTemplate(): MessageTemplate {
    return new EnReminderTemplate();
  }
  public createPromoTemplate(): MessageTemplate {
    return new EnPromoTemplate();
  }
}

export function getLocaleFactory(locale: "uz" | "ru" | "en"): LocaleFactory {
  switch (locale) {
    case "uz":
      return new UzFactory();
    case "ru":
      return new RuFactory();
    case "en":
      return new EnFactory();
    default:
      throw new Error(`Qo'llab-quvvatlanmaydigan til: ${locale}`);
  }
}
