'use strict';

/**
 * ============================================================
 *  DECORATOR PATTERN — xabarni qo'shimcha qayta ishlash
 * ============================================================
 * Xabar matni ustiga ISTALGAN TARTIBDA va ISTALGAN MIQDORDA "o'ram"
 * (wrapper) qo'yiladi:
 *   - TimestampDecorator  -> sana/vaqt qo'shadi
 *   - SignatureDecorator  -> imzo qo'shadi ("— NotifyHub jamoasi")
 *   - EncryptDecorator    -> matnni shifrlaydi (Sezar shifri)
 *   - UrgentDecorator     -> matnni KATTA harflarga o'tkazadi + 🔴
 *
 * NIMA UCHUN FLAG (with_timestamp=true, encrypt=true) EMAS?
 *   1) Flag'lar soni o'sganda kombinatsiyalar PORTLAYDI (2^N holat) va
 *      har biri uchun shartlar yozish kerak bo'ladi (kod ifloslanadi).
 *   2) TARTIB muhim bo'lganda flag bilan ifodalab bo'lmaydi
 *      (avval imzo keyin shifr yoki teskarisi — natija har xil).
 *   3) Har bir bezak alohida klass bo'lgani uchun SRP saqlanadi va
 *      yangi bezak qo'shish oson (mavjud kod o'zgarmaydi).
 *
 * Misol: Signature(Timestamp(Message("Dars ko'chirildi")))
 *   -> "Dars ko'chirildi [07.11.2026 15:30] — NotifyHub jamoasi"
 */

// ---------- Component (asosiy komponent) ----------
class Message {
  constructor(text) {
    this._text = text;
  }
  getText() {
    return this._text;
  }
}

// ---------- Base Decorator (o'ramning umumiy asosi) ----------
class MessageDecorator extends Message {
  constructor(message) {
    super('');
    this.message = message; // o'ralgan komponent (o'zi ham Message yoki Decorator bo'lishi mumkin)
  }
  getText() {
    return this.message.getText();
  }
}

// ---------- Concrete Decorators (aniq bezaklar) ----------

/** Sana va vaqtni qo'shadi: "... [07.11.2026 15:30]" */
class TimestampDecorator extends MessageDecorator {
  getText() {
    return `${this.message.getText()} ${formatNow()}`;
  }
}

/** Imzo qo'shadi: "... — NotifyHub jamoasi" */
class SignatureDecorator extends MessageDecorator {
  getText() {
    return `${this.message.getText()} — NotifyHub jamoasi`;
  }
}

/** Matnni Sezar shifri bilan shifrlaydi. */
class EncryptDecorator extends MessageDecorator {
  getText() {
    return `🔒 ${caesar(this.message.getText(), 3)}`;
  }
}

/** Matnni katta harflarga o'tkazadi va 🔴 belgisini qo'shadi. */
class UrgentDecorator extends MessageDecorator {
  getText() {
    return `🔴 ${this.message.getText().toUpperCase()}`;
  }
}

// ---------- Yordamchi funksiyalar ----------

function pad2(n) {
  return String(n).padStart(2, '0');
}

/** Joriy sanani [DD.MM.YYYY HH:MM] ko'rinishida qaytaradi. */
function formatNow(date = new Date()) {
  return `[${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()} ${pad2(
    date.getHours()
  )}:${pad2(date.getMinutes())}]`;
}

/**
 * Sezar shifri: har bir lotin/kirill harfini +shift pozitsiyaga suradi.
 * Harflar bo'lmagan belgilar (bo'shliq, raqam, emoji) o'zgarishsiz qoladi.
 */
function caesar(text, shift) {
  return text.replace(/[A-Za-zА-Яа-я]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift) % 26) + 65);        // A-Z
    if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + shift) % 26) + 97);       // a-z
    if (code >= 1040 && code <= 1071) return String.fromCharCode(((code - 1040 + shift) % 32) + 1040); // А-Я
    if (code >= 1072 && code <= 1103) return String.fromCharCode(((code - 1072 + shift) % 32) + 1072); // а-я
    return ch;
  });
}

/**
 * Nomlar ro'yxatidan bezaklarni KETMA-KET qo'llaydi.
 * Ro'yxatdagi tartib = o'ramlar tartibi (tashqaridan ichkariga).
 * @param {string} baseText
 * @param {string[]} names - ['timestamp','signature','encrypt','urgent']
 * @returns {string}
 */
function applyDecorators(baseText, names = []) {
  let msg = new Message(baseText);
  for (const name of names) {
    switch (name) {
      case 'timestamp': msg = new TimestampDecorator(msg); break;
      case 'signature': msg = new SignatureDecorator(msg); break;
      case 'encrypt':   msg = new EncryptDecorator(msg);   break;
      case 'urgent':    msg = new UrgentDecorator(msg);    break;
      default: /* noma'lum bezak e'tiborsiz qoldiriladi */ break;
    }
  }
  return msg.getText();
}

module.exports = {
  Message,
  MessageDecorator,
  TimestampDecorator,
  SignatureDecorator,
  EncryptDecorator,
  UrgentDecorator,
  applyDecorators,
  caesar,
  formatNow,
};
