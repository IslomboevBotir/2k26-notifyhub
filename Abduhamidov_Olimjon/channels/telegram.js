'use strict';

const { Channel } = require('./base');

/**
 * ============================================================
 *  BRIDGE — Realizatsiya: TelegramChannel (IMITATSIYA)
 * ============================================================
 * Haqiqiy tarmoq so'rovi YO'Q. Xabar kanal belgisi bilan konsolga
 * chiqariladi. Bu xizmat "tashqi kanal" ni modellashtiradi.
 */
class TelegramChannel extends Channel {
  constructor() {
    super();
    this.name = 'telegram';
  }

  send(recipient, text) {
    // Foydalanuvchining telegram username'i bo'lsa @username, aks holda ism
    const handle =
      typeof recipient.getTelegram === 'function' && recipient.getTelegram()
        ? '@' + recipient.getTelegram()
        : recipient.getName();

    console.log(`[TELEGRAM → ${handle}] ${text}`);
    return true;
  }
}

module.exports = { TelegramChannel };
