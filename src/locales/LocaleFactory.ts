import {
    Template,
    UzAlertTemplate, UzReminderTemplate, UzPromoTemplate,
    RuAlertTemplate, RuReminderTemplate, RuPromoTemplate,
    EnAlertTemplate, EnReminderTemplate, EnPromoTemplate,
} from "./LocaleTemplates";
import { Locale, NotificationType } from "../common";

// Abstract Factory: bitta til uchun mos shablonlar oilasini yaratadi
export interface LocaleFactory {
    createAlertTemplate(): Template;
    createReminderTemplate(): Template;
    createPromoTemplate(): Template;
}

export class UzFactory implements LocaleFactory {
    createAlertTemplate(): Template {
        return new UzAlertTemplate();
    }

    createReminderTemplate(): Template {
        return new UzReminderTemplate();
    }

    createPromoTemplate(): Template {
        return new UzPromoTemplate();
    }
}

export class RuFactory implements LocaleFactory {
    createAlertTemplate(): Template {
        return new RuAlertTemplate();
    }

    createReminderTemplate(): Template {
        return new RuReminderTemplate();
    }

    createPromoTemplate(): Template {
        return new RuPromoTemplate();
    }
}

export class EnFactory implements LocaleFactory {
    createAlertTemplate(): Template {
        return new EnAlertTemplate();
    }

    createReminderTemplate(): Template {
        return new EnReminderTemplate();
    }

    createPromoTemplate(): Template {
        return new EnPromoTemplate();
    }
}

export function getLocaleFactory(locale: Locale): LocaleFactory {
    switch (locale) {
        case "uz":
            return new UzFactory();
        case "ru":
            return new RuFactory();
        case "en":
            return new EnFactory();
    }
}

export function renderByLocale(locale: Locale, type: NotificationType, text: string): string {
    const factory = getLocaleFactory(locale);
    const template = type === "alert"
        ? factory.createAlertTemplate()
        : type === "reminder"
            ? factory.createReminderTemplate()
            : factory.createPromoTemplate();
    return template.render(text);
}
