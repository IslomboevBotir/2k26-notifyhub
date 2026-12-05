'use strict';

const { NotificationHistory } = require('./history');
const { TemplateStore } = require('./templates');
const { NotificationBuilder } = require('./builder');
const { createNotification } = require('../notifications/types');
const { ChannelFactory } = require('../channels/factory');
const { getLocaleFactory } = require('../locales/factories');
const { applyDecorators } = require('../decorators/messageDecorators');
const { createDefaultRegistry } = require('../recipients/recipients');

/**
 * ============================================================
 *  FACADE PATTERN (bonus) — NotifyHub
 * ============================================================
 * Butun ichki tuzilmani (Bridge + Abstract Factory + Decorator +
 * Adapter + Singleton + Composite + Factory Method + Builder +
 * Prototype) `main.js` dan YASHIRADI va sodda metodlar taqdim etadi:
 *   - send()               : xabar yuborish
 *   - sendFromTemplate()   : shablondan yuborish
 *   - showHistory()        : tarixni ko'rsatish
 *   - showStats()          : statistikani ko'rsatish
 *
 * `main.js` faqat shu sinf bilan ishlaydi — qolgan patternlar "kapot ostida".
 */
class NotifyHub {
  constructor() {
    this.history = NotificationHistory.getInstance(); // Singleton
    this.registry = createDefaultRegistry();          // Composite (qabul qiluvchilar daraxti)
    this.templates = new TemplateStore();             // Prototype (saqlangan shablonlar)
  }

  /** Yangi so'rovni qulay yig'ish uchun Builder qaytaradi. */
  builder() {
    return new NotificationBuilder();
  }

  getRecipientNames() {
    return this.registry.names();
  }

  /** Nom yoki obyekt berilgan qabul qiluvchini "tushunadi". */
  resolveRecipient(name) {
    if (!name) return null;
    if (typeof name !== 'string') return name; // allaqachon Recipient obyekti
    return this.registry.resolve(name);
  }

  /**
   * Asosiy yuborish amali — barcha patternlar shu yerda birlashadi.
   * @param {{type:string, locale:string, channel:string, recipient:(string|object), text:string, decorators?:string[]}} req
   * @returns {{total:number, success:number, failed:number}}
   */
  send({ type, locale, channel, recipient, text, decorators = [] }) {
    const localeFactory = getLocaleFactory(locale);      // Abstract Factory: til oilasi
    const chan = ChannelFactory.create(channel);         // Factory Method: kanalni yaratish
    const notification = createNotification(type, chan); // Bridge: abstraksiya + realizatsiya

    const target = this.resolveRecipient(recipient);
    if (!target) throw new Error(`Qabul qiluvchi topilmadi: "${recipient}"`);

    const users = target.recipients(); // Composite: guruhni rekursiv ochish
    let success = 0;

    for (const user of users) {
      // 1) Abstract Factory: tilga mos shablon orqali matnni tayyorlash
      const localized = notification.prepareText(localeFactory, text);
      // 2) Decorator: bezaklarni ketma-ket qo'llash (timestamp, signature, ...)
      const finalText = applyDecorators(localized, decorators);
      // 3) Bridge orqali yuborish (kanal turini ham oladi -> SMS priority uchun)
      const ok = notification.send(user, finalText);
      // 4) Singleton tarixiga yozib qo'yish
      this.history.record({
        channel,
        type,
        recipient: user.getName(),
        success: ok,
        text: finalText,
      });
      if (ok) success += 1;
    }

    return { total: users.length, success, failed: users.length - success };
  }

  /**
   * Saqlangan shablondan NUSXA olib yuboradi (Prototype).
   * @param {string} templateName
   * @param {{text?:string, recipient?:string}} [overrides]
   */
  sendFromTemplate(templateName, { text, recipient } = {}) {
    const base = this.templates.get(templateName);
    if (!base) throw new Error(`Shablon topilmadi: "${templateName}"`);

    let tpl = base.clone(); // Prototype.clone()
    if (text) tpl = tpl.withText(text);
    if (recipient) tpl = tpl.withRecipient(recipient);

    return this.send(tpl.toRequest());
  }

  /** Tarixni ko'rsatadi. */
  showHistory() {
    const entries = this.history.all();
    if (entries.length === 0) {
      console.log("\nTarix bo'sh.");
      return;
    }
    console.log(`\n--- Yuborishlar tarixi (${entries.length}) ---`);
    entries.forEach((e, i) => {
      const mark = e.success ? '✅' : '✖';
      console.log(`${i + 1}. ${mark} [${e.type}/${e.channel}] → ${e.recipient}: ${e.text}`);
    });
  }

  /** Statistikani ko'rsatadi (Singleton hisoblaydi). */
  showStats() {
    const s = this.history.stats();
    console.log('\n--- Statistika ---');
    console.log(`Jami urinishlar: ${s.total}  |  Muvaffaqiyatli: ${s.success}  |  Xatolar: ${s.errors}`);

    const channels = Object.entries(s.byChannel).map(([k, v]) => `${k}: ${v}`).join(' | ') || '—';
    const types = Object.entries(s.byType).map(([k, v]) => `${k}: ${v}`).join(' | ') || '—';
    console.log(`  Kanallar: ${channels}`);
    console.log(`  Turlar:   ${types}`);
  }
}

module.exports = { NotifyHub };
