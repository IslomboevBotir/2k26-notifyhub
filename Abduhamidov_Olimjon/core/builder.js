'use strict';

/**
 * ============================================================
 *  BUILDER PATTERN (bonus)
 * ============================================================
 * Murakkab (ko'p parametrli) so'rovni BOSQICHMA-BOSQICH va O'QILADIGAN
 * qilib yig'adi. Konstruktorda 7-8 ta argument berish o'rniga:
 *
 *   new NotificationBuilder()
 *     .type('alert').locale('uz').channel('sms')
 *     .to('3-kurs').text('...').withTimestamp().build();
 *
 * Uslub (fluent interface): har bir metod `this` qaytaradi -> zanjir hosil bo'ladi.
 */
class NotificationBuilder {
  constructor() {
    // Standart (default) qiymatlar
    this._req = {
      type: 'reminder',
      locale: 'uz',
      channel: 'console',
      recipient: null,
      text: '',
      decorators: [],
    };
  }

  type(t)    { this._req.type = t; return this; }
  locale(l)  { this._req.locale = l; return this; }
  channel(c) { this._req.channel = c; return this; }
  to(r)      { this._req.recipient = r; return this; }
  text(t)    { this._req.text = t; return this; }

  // Qulaylik uchun bezaklar (Decorator bilan bog'lanadi)
  withTimestamp() { this._req.decorators.push('timestamp'); return this; }
  withSignature() { this._req.decorators.push('signature'); return this; }
  withEncrypt()   { this._req.decorators.push('encrypt'); return this; }
  withUrgent()    { this._req.decorators.push('urgent'); return this; }

  /** Bezaklarni to'liq ro'yxat bilan almashtirish. */
  decorators(list) {
    this._req.decorators = [...list];
    return this;
  }

  /** Yakuniy so'rov obyektini qaytaradi (Hub.send() uchun). */
  build() {
    if (!this._req.recipient) {
      throw new Error("Builder: qabul qiluvchi (to) ko'rsatilmagan");
    }
    return { ...this._req, decorators: [...this._req.decorators] };
  }
}

module.exports = { NotificationBuilder };
