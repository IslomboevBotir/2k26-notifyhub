/** ABSTRACT FACTORY: mahsulot interfeyslari (uchta turdagi shablon). */
export interface AlertTemplate {
  render(text: string): string;
}
export interface ReminderTemplate {
  render(text: string): string;
}
export interface PromoTemplate {
  render(text: string): string;
}

// ----- O'zbek oilasi -----
export class UzAlertTemplate implements AlertTemplate {
  render(text: string): string {
    return `⚠️ DIQQAT: ${text}`;
  }
}
export class UzReminderTemplate implements ReminderTemplate {
  render(text: string): string {
    return `Eslatma: ${text}`;
  }
}
export class UzPromoTemplate implements PromoTemplate {
  render(text: string): string {
    return `Aksiya: ${text}`;
  }
}

// ----- Rus oilasi -----
export class RuAlertTemplate implements AlertTemplate {
  render(text: string): string {
    return `ВНИМАНИЕ: ${text}`;
  }
}
export class RuReminderTemplate implements ReminderTemplate {
  render(text: string): string {
    return `Напоминание: ${text}`;
  }
}
export class RuPromoTemplate implements PromoTemplate {
  render(text: string): string {
    return `Акция: ${text}`;
  }
}

// ----- Ingliz oilasi -----
export class EnAlertTemplate implements AlertTemplate {
  render(text: string): string {
    return `WARNING: ${text}`;
  }
}
export class EnReminderTemplate implements ReminderTemplate {
  render(text: string): string {
    return `Reminder: ${text}`;
  }
}
export class EnPromoTemplate implements PromoTemplate {
  render(text: string): string {
    return `Promo: ${text}`;
  }
}