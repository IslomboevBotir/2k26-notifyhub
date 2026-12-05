'use strict';

const { Channel } = require('./base');

/**
 * ============================================================
 *  ADAPTER PATTERN — "Eski" SMS shlyuzni ulash
 * ============================================================
 * MUAMMO:
 *   LegacySmsGateway — TASHQI kutubxona, shuning uchun uni O'ZGARTIRIB
 *   BO'LMAYDI (kodi begona, yangilanishi mumkin, imzosini buzmang).
 *   Uning interfeysi:
 *       send_sms(phone: string, payload: bytes, priority_code: int) -> int  // 200 yoki 400
 *   Bizning Channel interfeysimiz esa:
 *       send(recipient, text) -> boolean
 *   bilan MOS KELMAYDI.
 *
 * YECHIM (Adapter):
 *   SmsChannelAdapter ikkala interfeys orasida "tarjimon" vazifasini bajaradi:
 *     1) matn (string)  -> bytes        (Buffer.from(..., 'utf8'))
 *     2) tur (type)     -> priority_code (alert=1, reminder=2, promo=3)
 *     3) javob (200/400)-> boolean       (200 -> true)
 *
 * DIQQAT: LegacySmsGateway kodiga TEGILMAYDI — bu Adapter'ning mohiyati.
 */

/**
 * "Eski" SMS shlyuzi (tashqi kutubxona).
 * Interfeysimizdan farqli — biz uni o'zgartirmaymiz.
 */
class LegacySmsGateway {
  /**
   * Diqqat: bu metod o'zgartirilmaydi (tashqi kutubxonadan kelgan).
   * @param {string} phone
   * @param {Buffer} payload
   * @param {number} priority_code
   * @returns {number} muvaffaqiyatli bo'lsa 200, xato bo'lsa 400
   */
  send_sms(phone, payload, priority_code) {
    // --- tashqi shlyuzni IMITATSIYA qiluvchi mantiq (haqiqiy so'rov yo'q) ---
    if (!phone || typeof phone !== 'string') return 400; // noto'g'ri raqam
    if (!payload || payload.length === 0) return 400;    // bo'sh xabar
    // priority_code va payload ishlatilishini ko'rsatamiz (real shlyuzda muhim)
    void priority_code;
    return 200; // muvaffaqiyat
  }
}

/** Bildirishnoma turi -> priority_code xaritasi (talab: Alert=1, Reminder=2, Promo=3). */
const PRIORITY_CODE = { alert: 1, reminder: 2, promo: 3 };

/**
 * Adapter: LegacySmsGateway ni bizning Channel interfeysiga moslashtiradi.
 */
class SmsChannelAdapter extends Channel {
  constructor(gateway) {
    super();
    this.name = 'sms';
    this.gateway = gateway || new LegacySmsGateway();
  }

  /**
   * @param {import('../recipients/recipients').Recipient} recipient
   * @param {string} text
   * @param {string} type - bildirishnoma turi (priority_code uchun)
   * @returns {boolean}
   */
  send(recipient, text, type) {
    const phone =
      typeof recipient.getPhone === 'function' && recipient.getPhone()
        ? recipient.getPhone()
        : recipient.getName();

    const payload = Buffer.from(text, 'utf8'); // (1) matn -> bytes
    const priority = PRIORITY_CODE[type] || 3; // (2) tur -> priority_code
    const code = this.gateway.send_sms(phone, payload, priority);
    const ok = code === 200;                   // (3) javob kodi -> boolean

    if (ok) {
      console.log(`[SMS → ${phone}] ${text}`);
    } else {
      console.log(`[SMS → ${phone}] ✖ Yuborilmadi (kod ${code})`);
    }
    return ok;
  }
}

module.exports = { LegacySmsGateway, SmsChannelAdapter, PRIORITY_CODE };
