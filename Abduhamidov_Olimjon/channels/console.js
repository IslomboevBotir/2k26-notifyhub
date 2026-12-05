'use strict';

const { Channel } = require('./base');

/**
 * ============================================================
 *  BRIDGE — Realizatsiya: ConsoleChannel
 * ============================================================
 * Xabarni faqat konsolga chiqaradi (eng oddiy kanal).
 */
class ConsoleChannel extends Channel {
  constructor() {
    super();
    this.name = 'console';
  }

  send(recipient, text) {
    console.log(`[CONSOLE → ${recipient.getName()}] ${text}`);
    return true;
  }
}

module.exports = { ConsoleChannel };
