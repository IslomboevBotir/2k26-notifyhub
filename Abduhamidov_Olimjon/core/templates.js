'use strict';

/**
 * ============================================================
 *  PROTOTYPE PATTERN (bonus) — saqlangan tarqatma shablonlari
 * ============================================================
 * Tez-tez qayta ishlatiladigan tarqatmalar (masalan "Haftalik eslatma")
 * saqlanadi. Shablon clone() orqali NUSXALANADI; nusxada faqat matn yoki
 * qabul qiluvchi o'zgartiriladi, qolgan sozlamalar saqlanib qoladi.
 *
 * NIMA UCHUN FOYDALI?
 *   - Har safar noldan yig'ish o'rniga tayyor konfiguratsiyani nusxalash;
 *   - clone() daraxt/massivlarni ham ko'chiradi -> mustaqil nusxa.
 */

class DistributionTemplate {
  constructor({ name, type, locale, channel, text, recipients, decorators }) {
    this.name = name;
    this.type = type;
    this.locale = locale;
    this.channel = channel;
    this.text = text;
    this.recipients = recipients || [];
    this.decorators = decorators || [];
  }

  /** Chuqur nusxa: massivlar ham alohida ko'chiriladi (mustaqillik uchun). */
  clone() {
    return new DistributionTemplate({
      name: this.name,
      type: this.type,
      locale: this.locale,
      channel: this.channel,
      text: this.text,
      recipients: [...this.recipients],
      decorators: [...this.decorators],
    });
  }

  // Nusxani o'zgartirib, yangi shablon qaytaruvchi yordamchilar
  withText(newText) {
    const copy = this.clone();
    copy.text = newText;
    return copy;
  }
  withRecipient(r) {
    const copy = this.clone();
    copy.recipients = [r];
    return copy;
  }

  /** Shablonni Hub.send() uchun so'rov obyektiga aylantiradi. */
  toRequest() {
    return {
      type: this.type,
      locale: this.locale,
      channel: this.channel,
      text: this.text,
      decorators: [...this.decorators],
      recipient: this.recipients[0] || null,
    };
  }
}

/** Saqlangan shablonlar ombori (Prototype registry). */
class TemplateStore {
  constructor() {
    this.templates = new Map();
    this._seed();
  }

  _seed() {
    this.add(new DistributionTemplate({
      name: 'Haftalik eslatma',
      type: 'reminder',
      locale: 'uz',
      channel: 'telegram',
      text: 'Ertaga dars jadvali yangilanadi',
      recipients: ['3-kurs'],
      decorators: ['timestamp'],
    }));
    this.add(new DistributionTemplate({
      name: 'Muhim ogohlantirish',
      type: 'alert',
      locale: 'uz',
      channel: 'sms',
      text: 'Server ishlamayapti',
      recipients: ['301-guruh'],
      decorators: ['urgent', 'signature'],
    }));
    this.add(new DistributionTemplate({
      name: 'Yangi aksiya',
      type: 'promo',
      locale: 'en',
      channel: 'console',
      text: 'Black Friday -50%',
      recipients: ['hammaga'],
      decorators: ['signature'],
    }));
  }

  add(t)      { this.templates.set(t.name, t); return this; }
  get(name)   { return this.templates.get(name) || null; }
  names()     { return Array.from(this.templates.keys()); }
}

module.exports = { DistributionTemplate, TemplateStore };
