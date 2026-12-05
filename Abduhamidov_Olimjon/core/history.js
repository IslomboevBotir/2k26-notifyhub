'use strict';

/**
 * ============================================================
 *  SINGLETON PATTERN — tarix va statistika
 * ============================================================
 * NotificationHistory BUTUN dastur uchun YAGONA obyekt.
 * Qayerda `new NotificationHistory()` chaqirilmasin — baribir aynan
 * BITTA nusxa qaytadi. Bu muhim, chunki tarix va statistika yagona
 * bo'lishi kerak (turli modullar bir xil ma'lumotni ko'rishi uchun).
 *
 * Kamchiliklari (himoya savoli uchun):
 *   - Global holat (test yozishni qiyinlashtiradi);
 *   - Yashirin bog'liqlik (kim qachon o'zgarganini kuzatish qiyin);
 *   - Ko'p oqimli (multithread) muhitda sinxronizatsiya talab qiladi.
 *   => Shuning uchun faqat HAQIQATAN bitta global resurs kerak bo'lganda ishlatiladi.
 */
class NotificationHistory {
  constructor() {
    if (NotificationHistory._instance) {
      return NotificationHistory._instance; // allaqachon yaratilgan nusxani qaytaramiz
    }
    /** @type {Array<{at: Date, channel: string, type: string, recipient: string, success: boolean, text: string}>} */
    this.entries = [];
    NotificationHistory._instance = this;
  }

  /** Yagona nusxaga murojaat qilishning rasmiy usuli. */
  static getInstance() {
    if (!NotificationHistory._instance) new NotificationHistory();
    return NotificationHistory._instance;
  }

  /** Bitta yuborish amalini tarixga yozib qo'yadi. */
  record({ channel, type, recipient, success, text }) {
    this.entries.push({ at: new Date(), channel, type, recipient, success, text });
  }

  all() {
    return this.entries;
  }

  /** Tarixni tozalash (test/demo uchun). */
  reset() {
    this.entries = [];
    return this;
  }

  /**
   * Statistika: kanal va tur bo'yicha sonlar, hamda xatolar soni.
   * @returns {{total:number, success:number, errors:number, byChannel:Object, byType:Object}}
   */
  stats() {
    const byChannel = {};
    const byType = {};
    let errors = 0;

    for (const e of this.entries) {
      byChannel[e.channel] = (byChannel[e.channel] || 0) + 1;
      byType[e.type] = (byType[e.type] || 0) + 1;
      if (!e.success) errors += 1;
    }

    return {
      total: this.entries.length,
      success: this.entries.filter((e) => e.success).length,
      errors,
      byChannel,
      byType,
    };
  }
}

module.exports = { NotificationHistory };
