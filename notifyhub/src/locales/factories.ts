import {
  EnAlertTemplate,
  EnPromoTemplate,
  EnReminderTemplate,
  RuAlertTemplate,
  RuPromoTemplate,
  RuReminderTemplate,
  UzAlertTemplate,
  UzPromoTemplate,
  UzReminderTemplate,
} from "./templates";
import type { AlertTemplate, PromoTemplate, ReminderTemplate } from "./templates";

export const LOCALES = ["uz", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** ABSTRACT FACTORY: bitta til uchun o'zaro mos shablonlar OILASINI yaratadi. */
export interface LocaleFactory {
  createAlertTemplate(): AlertTemplate;
  createReminderTemplate(): ReminderTemplate;
  createPromoTemplate(): PromoTemplate;
}

export class UzFactory implements LocaleFactory {
  createAlertTemplate(): AlertTemplate {
    return new UzAlertTemplate();
  }
  createReminderTemplate(): ReminderTemplate {
    return new UzReminderTemplate();
  }
  createPromoTemplate(): PromoTemplate {
    return new UzPromoTemplate();
  }
}

export class RuFactory implements LocaleFactory {
  createAlertTemplate(): AlertTemplate {
    return new RuAlertTemplate();
  }
  createReminderTemplate(): ReminderTemplate {
    return new RuReminderTemplate();
  }
  createPromoTemplate(): PromoTemplate {
    return new RuPromoTemplate();
  }
}

export class EnFactory implements LocaleFactory {
  createAlertTemplate(): AlertTemplate {
    return new EnAlertTemplate();
  }
  createReminderTemplate(): ReminderTemplate {
    return new EnReminderTemplate();
  }
  createPromoTemplate(): PromoTemplate {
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