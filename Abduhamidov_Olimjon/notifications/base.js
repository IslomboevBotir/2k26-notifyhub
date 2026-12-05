'use strict';

/**
 * ============================================================
 *  BRIDGE PATTERN — Abstraksiya tomoni ("Notification")
 * ============================================================
 * NIMA UCHUN KERAK?
 *   Bildirishnoma TURI (alert / reminder / promo) va YETKAZISH KANALI
 *   (console / file / telegram / sms) bir-biridan MUSTAQIL rivojlanishi kerak.
 *
 *   Bridge bo'lmaganda har bir juftlik uchun alohida klass yozish kerak bo'lardi:
 *      TelegramAlert, SmsAlert, FileAlert, TelegramReminder, ...
 *      => klasslar soni M x N ga portlaydi (3 tur x 4 kanal = 12 klass).
 *
 *   Bridge bilan esa:
 *      - Notification ierarxiyasi -> "abstraksiya"     (M ta klass)
 *      - Channel ierarxiyasi      -> "realizatsiya"    (N ta klass)
 *      => jami M + N ta klass yetarli (3 + 4 = 7).
 *
 *   BOG'LANISH: Notification ichida Channel'ga HAVOLA saqlanadi (kompozitsiya).
 *   Shu sababli yangi kanal qo'shilganda bildirishnoma klasslariga TEGISh
 *   kerak emas — bu Bridge'ning eng katta foydasi.
 */

class Notification {
  /**
   * @param {import('../channels/base').Channel} channel - yetkazish kanali (realizatsiya)
   */
  constructor(channel) {
    if (new.target === Notification) {
      throw new Error("Notification — abstrakt klass, uni to'g'ridan-to'g'ri yaratib bo'lmaydi");
    }
    // Bridge o'zagi: abstraksiya realizatsiyaga havola qiladi (kompozitsiya, meros emas)
    this.channel = channel;
    this.type = 'notification';
  }

  /** @returns {string} bildirishnoma turi (alert / reminder / promo) */
  getType() {
    return this.type;
  }

  /**
   * ABSTRACT FACTORY bilan bog'lanish nuqtasi:
   * har bir aniq bildirishnoma o'zi qaysi shablon oilasidan
   * foydalanishini belgilaydi (alert -> createAlertTemplate va h.k.).
   */
  getTemplate(localeFactory) {
    throw new Error('getTemplate() — abstrakt metod');
  }

  /**
   * Xom matnni tilga mos shablon orqali qayta ishlab, tayyor matn qaytaradi.
   * @param {import('../locales/factories').LocaleFactory} localeFactory
   * @param {string} rawText
   * @returns {string}
   */
  prepareText(localeFactory, rawText) {
    return this.getTemplate(localeFactory).render(rawText);
  }

  /**
   * Xabarni kanal orqali yuboradi.
   * Kanalga o'zining turini ham uzatadi (masalan SMS Adapter priority_code uchun kerak).
   * @param {import('../recipients/recipients').Recipient} recipient
   * @param {string} text
   * @returns {boolean}
   */
  send(recipient, text) {
    return this.channel.send(recipient, text, this.type);
  }
}

module.exports = { Notification };
