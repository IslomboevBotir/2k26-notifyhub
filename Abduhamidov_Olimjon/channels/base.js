'use strict';

/**
 * ============================================================
 *  BRIDGE PATTERN — Realizatsiya tomoni ("Channel")
 * ============================================================
 * Kanal "interfeysi" sodda va barqaror: send(recipient, text) -> boolean.
 *
 * Bu ierarxiya Notification ierarxiyasidan mustaqil o'sadi.
 * Shu sababli yangi kanal qo'shilsa (masalan WhatsAppChannel), faqat
 * shu faylga sinf qo'shiladi — bildirishnoma klasslari O'ZGARMAYDI.
 *
 * send() ning uchinchi parametri `type` ixtiyoriy: ko'pchilik kanallar
 * uni e'tiborsiz qoldiradi, faqat SMS Adapter priority_code uchun ishlatadi.
 */
class Channel {
  constructor() {
    if (new.target === Channel) {
      throw new Error('Channel — abstrakt klass');
    }
    this.name = 'channel';
  }

  /** @returns {string} kanal nomi (statistika uchun) */
  getName() {
    return this.name;
  }

  /**
   * Xabarni yetkazadi.
   * @param {import('../recipients/recipients').Recipient} recipient
   * @param {string} text
   * @param {string} [type] - bildirishnoma turi (faqat ayrim kanallar ishlatadi)
   * @returns {boolean} muvaffaqiyatli bo'lsa true
   */
  send(recipient, text, type) {
    throw new Error('send() — abstrakt metod');
  }
}

module.exports = { Channel };
