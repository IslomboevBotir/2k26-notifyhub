'use strict';

const fs = require('fs');
const path = require('path');
const { Channel } = require('./base');

/**
 * ============================================================
 *  BRIDGE — Realizatsiya: FileChannel
 * ============================================================
 * Xabarni faylga (append) yozadi. Fayl loyiha ildizida saqlanadi.
 */
class FileChannel extends Channel {
  constructor(filePath) {
    super();
    this.name = 'file';
    // Fayl to'g'ridan-to'g'ri loyiha papkasida (notifyhub-js/notifyhub.log) saqlanadi
    this.filePath = filePath || path.join(__dirname, '..', 'notifyhub.log');
  }

  send(recipient, text) {
    const line = `[${new Date().toISOString()}] [FILE → ${recipient.getName()}] ${text}\n`;
    try {
      fs.appendFileSync(this.filePath, line, 'utf8');
      console.log(`[FILE → ${this.filePath}] ${text}`);
      return true;
    } catch (err) {
      console.log(`[FILE] ✖ yozishda xato: ${err.message}`);
      return false;
    }
  }
}

module.exports = { FileChannel };
