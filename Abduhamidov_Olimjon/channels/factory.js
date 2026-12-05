'use strict';

const { ConsoleChannel } = require('./console');
const { FileChannel } = require('./file');
const { TelegramChannel } = require('./telegram');
const { SmsChannelAdapter } = require('./smsAdapter');

/**
 * ============================================================
 *  FACTORY METHOD (bonus pattern)
 * ============================================================
 * Nom bo'yicha kanal yaratadi: ChannelFactory.create('telegram').
 *
 * NIMA UCHUN FOYDALI?
 *   - Kenyotgan kod (`main.js`, `hub.js`) kanallarning aniq klasslarini
 *     bilmaydi — faqat nomini biladi. Bu "loose coupling" beradi.
 *   - Yangi kanal qo'shilganda faqat shu fabrikaga bitta `case` qo'shiladi;
 *     qolgan kod o'zgarmaydi (Open/Closed prinsipi).
 */
class ChannelFactory {
  /**
   * @param {string} name - console | file | telegram | sms
   * @returns {import('./base').Channel}
   */
  static create(name) {
    switch ((name || '').toLowerCase()) {
      case 'console':
        return new ConsoleChannel();
      case 'file':
        return new FileChannel();
      case 'telegram':
        return new TelegramChannel();
      case 'sms':
        return new SmsChannelAdapter();
      default:
        throw new Error(`Noma'lum kanal: ${name}`);
    }
  }

  /** Mavjud kanal nomlari (menyuda ko'rsatish uchun). */
  static available() {
    return ['console', 'file', 'telegram', 'sms'];
  }
}

module.exports = { ChannelFactory };
