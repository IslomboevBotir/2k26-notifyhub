'use strict';

const { Notification } = require('./base');

/**
 * ============================================================
 *  BRIDGE PATTERN — RefinedAbstraction (aniq turlar)
 * ============================================================
 * Notification abstraksiyasining aniq amalga oshirilishi.
 * Har bir tur faqat O'ZINING shablonini Abstract Factory'dan so'raydi,
 * qaysi KANAL orqali yuborilishini esa bilmaydi (Bridge ajratib turadi).
 */

/** Ogohlantirish (Alert) bildirishnomasi. */
class AlertNotification extends Notification {
  constructor(channel) {
    super(channel);
    this.type = 'alert';
  }
  getTemplate(f) {
    return f.createAlertTemplate();
  }
}

/** Eslatma (Reminder) bildirishnomasi. */
class ReminderNotification extends Notification {
  constructor(channel) {
    super(channel);
    this.type = 'reminder';
  }
  getTemplate(f) {
    return f.createReminderTemplate();
  }
}

/** Reklama (Promo) bildirishnomasi. */
class PromoNotification extends Notification {
  constructor(channel) {
    super(channel);
    this.type = 'promo';
  }
  getTemplate(f) {
    return f.createPromoTemplate();
  }
}

/**
 * Tur nomi bo'yicha bildirishnoma yaratuvchi yordamchi (Factory uslubi).
 * Bu yerda Bridge "abstraksiya" tomoni kanal (realizatsiya) bilan bog'lanadi.
 * @param {string} type
 * @param {import('../channels/base').Channel} channel
 * @returns {Notification}
 */
function createNotification(type, channel) {
  switch (type) {
    case 'alert':
      return new AlertNotification(channel);
    case 'reminder':
      return new ReminderNotification(channel);
    case 'promo':
      return new PromoNotification(channel);
    default:
      throw new Error(`Noma'lum bildirishnoma turi: ${type}`);
  }
}

module.exports = {
  AlertNotification,
  ReminderNotification,
  PromoNotification,
  createNotification,
};
