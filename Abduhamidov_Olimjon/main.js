'use strict';

/**
 * ============================================================
 *  NotifyHub — konsol menyusi (kirish nuqtasi)
 * ============================================================
 * Bu fayl butun ichki tuzilmani bilmaydi. U faqat FACADE (NotifyHub)
 * bilan ishlaydi. Patternlar "kapot ostida" yashiringan.
 *   node main.js   yoki   npm start
 */

const readline = require('readline');
const { NotifyHub } = require('./core/hub');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// ---------------------------------------------------------------------------
// Kirish oqimini BUFERGA yig'ib boshqarish.
// Sabab: `rl.question` faqat bitta satrga "obuna" bo'ladi. Fayl/pipe orqali
// bir vaqtda bir nechta satr kelsa, qolganlari yo'qolib qoladi. Shuning uchun
// 'line' hodisalarini navbatga (queue) yig'amiz va `ask()` navbatdan oladi.
// Bu ham interaktiv, ham pipe (fayl orqali) kiritishda bir xil ishlaydi.
// ---------------------------------------------------------------------------
const lineQueue = [];
const waiters = [];
let closed = false;

rl.on('line', (line) => {
  const value = line.trim();
  if (waiters.length) waiters.shift()(value);
  else lineQueue.push(value);
});

rl.on('close', () => {
  closed = true;
  while (waiters.length) waiters.shift()(null); // EOF: kutayotganlarni bo'shatamiz
});

/** Savol beradi va javobni qaytaradi (Promise). EOF bo'lsa null qaytaradi. */
function ask(question) {
  process.stdout.write(question);
  if (lineQueue.length) return Promise.resolve(lineQueue.shift());
  if (closed) return Promise.resolve(null);
  return new Promise((resolve) => waiters.push(resolve));
}

const hub = new NotifyHub();

function printMenu() {
  console.log('\n========= NotifyHub =========');
  console.log('1. Bildirishnoma yuborish');
  console.log('2. Tarix');
  console.log('3. Statistika');
  console.log('4. Tarqatma shablonlari');
  console.log('0. Chiqish');
}

/** 1-variant: yangi bildirishnoma yuborish. */
async function sendFlow() {
  const type = ((await ask('Tur (alert / reminder / promo): ')) || 'reminder').toLowerCase();
  const locale = ((await ask('Til (uz / ru / en): ')) || 'uz').toLowerCase();
  const channel = ((await ask('Kanal (console / file / telegram / sms): ')) || 'console').toLowerCase();

  console.log('Mavjud qabul qiluvchilar: ' + hub.getRecipientNames().join(', '));
  const recipient = await ask('Qabul qiluvchi (ism yoki guruh): ');
  const text = await ask('Matn: ');

  const decorRaw = (await ask("Qo'shimchalar (timestamp, signature, encrypt, urgent): ")) || '';
  const decorators = decorRaw.split(',').map((s) => s.trim()).filter(Boolean);

  try {
    const res = hub.send({ type, locale, channel, recipient, text, decorators });
    console.log(`\n✅ Yuborildi: ${res.total} tadan ${res.success} tasi (xato: ${res.failed})`);
  } catch (err) {
    console.log('✖ Xato: ' + err.message);
  }
}

/** 4-variant: saqlangan shablondan yuborish (Prototype). */
async function templatesFlow() {
  const names = hub.templates.names();
  console.log('\n--- Tarqatma shablonlari ---');
  names.forEach((n, i) => console.log(`${i + 1}. ${n}`));
  if (names.length === 0) return;

  const name = await ask('Shablon nomini kiriting: ');
  if (!name) return;
  if (!hub.templates.get(name)) {
    console.log("✖ Bunday shablon yo'q.");
    return;
  }

  const overrides = {};
  const newText = await ask("Yangi matn (bo'sh = o'zgarmasin): ");
  if (newText) overrides.text = newText;
  const newRecipient = await ask("Qabul qiluvchi (bo'sh = o'zgarmasin): ");
  if (newRecipient) overrides.recipient = newRecipient;

  try {
    const res = hub.sendFromTemplate(name, overrides);
    console.log(`\n✅ Shablondan yuborildi: ${res.total} tadan ${res.success} tasi (xato: ${res.failed})`);
  } catch (err) {
    console.log('✖ Xato: ' + err.message);
  }
}

/** Asosiy sikl. */
async function main() {
  while (true) {
    printMenu();
    const choice = await ask('> ');

    if (choice === null) {
      console.log('\nXayr!');
      rl.close();
      return;
    }

    switch (choice) {
      case '1':
        await sendFlow();
        break;
      case '2':
        hub.showHistory();
        break;
      case '3':
        hub.showStats();
        break;
      case '4':
        await templatesFlow();
        break;
      case '0':
        console.log('Xayr!');
        rl.close();
        return;
      default:
        console.log("Noma'lum buyruq, qaytadan urinib ko'ring.");
    }
  }
}

main();
