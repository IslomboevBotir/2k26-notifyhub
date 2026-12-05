'use strict';

/**
 * ============================================================
 *  ABSTRACT FACTORY PATTERN — tillar bo'yicha shablonlar to'plami
 * ============================================================
 * Fabrika BITTA til uchun O'ZARO MOS obyektlar OILASINI yaratadi:
 *   ogohlantirish + eslatma + reklama shablonlari.
 *
 * NIMA UCHUN Factory Method EMAS, Abstract Factory?
 *   - Factory Method yagona obyekt yaratadi (bitta shablon).
 *   - Bu yerda esa shablonlar BIRGALIKDA, bir tildan foydalaniladi.
 *     Abstract Factory "oila butunligi" ni kafolatlaydi: UzFactory faqat
 *     o'zbekcha shablonlar beradi, aralashib ketmaydi.
 *   => bitta xabarda turli tillar aralashib ketmaydi.
 *
 * Tuzilma:
 *   LocaleFactory
 *   ├── UzFactory -> UzAlertTemplate, UzReminderTemplate, UzPromoTemplate
 *   ├── RuFactory -> RuAlertTemplate, ...
 *   └── EnFactory -> EnAlertTemplate, ...
 */

// ---------- UZ shablonlari ----------
class UzAlertTemplate    { render(t) { return `⚠️ DIQQAT: ${t}`; } }
class UzReminderTemplate { render(t) { return `Eslatma: ${t}`; } }
class UzPromoTemplate    { render(t) { return `🎉 Aksiya: ${t}`; } }

// ---------- RU shablonlari ----------
class RuAlertTemplate    { render(t) { return `⚠️ ВНИМАНИЕ: ${t}`; } }
class RuReminderTemplate { render(t) { return `Напоминание: ${t}`; } }
class RuPromoTemplate    { render(t) { return `🎉 Акция: ${t}`; } }

// ---------- EN shablonlari ----------
class EnAlertTemplate    { render(t) { return `⚠️ WARNING: ${t}`; } }
class EnReminderTemplate { render(t) { return `Reminder: ${t}`; } }
class EnPromoTemplate    { render(t) { return `🎉 Promo: ${t}`; } }

/**
 * Abstrakt fabrika — har bir til o'zaro mos shablonlar oilasini beradi.
 */
class LocaleFactory {
  createAlertTemplate()    { throw new Error('createAlertTemplate — abstrakt metod'); }
  createReminderTemplate() { throw new Error('createReminderTemplate — abstrakt metod'); }
  createPromoTemplate()    { throw new Error('createPromoTemplate — abstrakt metod'); }
}

// ---------- Aniq fabrikalar (bitta til = bitta oila) ----------
class UzFactory extends LocaleFactory {
  createAlertTemplate()    { return new UzAlertTemplate(); }
  createReminderTemplate() { return new UzReminderTemplate(); }
  createPromoTemplate()    { return new UzPromoTemplate(); }
}

class RuFactory extends LocaleFactory {
  createAlertTemplate()    { return new RuAlertTemplate(); }
  createReminderTemplate() { return new RuReminderTemplate(); }
  createPromoTemplate()    { return new RuPromoTemplate(); }
}

class EnFactory extends LocaleFactory {
  createAlertTemplate()    { return new EnAlertTemplate(); }
  createReminderTemplate() { return new EnReminderTemplate(); }
  createPromoTemplate()    { return new EnPromoTemplate(); }
}

/**
 * Til nomi bo'yicha fabrikani qaytaradi.
 * @param {string} locale - uz | ru | en
 * @returns {LocaleFactory}
 */
function getLocaleFactory(locale) {
  switch ((locale || 'uz').toLowerCase()) {
    case 'uz': return new UzFactory();
    case 'ru': return new RuFactory();
    case 'en': return new EnFactory();
    default:   throw new Error(`Noma'lum til: ${locale}`);
  }
}

module.exports = {
  LocaleFactory,
  UzFactory,
  RuFactory,
  EnFactory,
  getLocaleFactory,
  UzAlertTemplate,
  UzReminderTemplate,
  UzPromoTemplate,
  RuAlertTemplate,
  RuReminderTemplate,
  RuPromoTemplate,
  EnAlertTemplate,
  EnReminderTemplate,
  EnPromoTemplate,
};
