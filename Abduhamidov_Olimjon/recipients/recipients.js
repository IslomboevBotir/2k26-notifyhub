'use strict';

/**
 * ============================================================
 *  COMPOSITE PATTERN (bonus) — qabul qiluvchilar daraxti
 * ============================================================
 * Qabul qiluvchilar daraxt (tree) ko'rinishida:
 *   Group("3-kurs")
 *   ├── Group("301-guruh") -> User("Ali"), User("Vali")
 *   └── Group("302-guruh") -> User("Hasan"), User("Husan")
 *
 * User (barg/leaf) va Group (tugun/composite) BIR XIL interfeysga ega:
 *   getName(), recipients().
 *
 * Shu sababli yuboruvchi kod uchun FARQI YO'Q: bitta foydalanuvchiga ham,
 * ichma-ich guruhga ham bir xil murojaat qilinadi. Guruhga yuborilgan xabar
 * REKURSIV ravishda har bir foydalanuvchiga yetib boradi.
 */

class Recipient {
  constructor(name) {
    this.name = name;
  }
  getName() {
    return this.name;
  }
  /** @returns {User[]} daraxtdagi barcha foydalanuvchilar */
  recipients() {
    return [this];
  }
}

/** Barg (leaf): bitta foydalanuvchi. */
class User extends Recipient {
  constructor(name, phone, telegram) {
    super(name);
    this.phone = phone || null;
    this.telegram = telegram || null;
  }
  getPhone() { return this.phone; }
  getTelegram() { return this.telegram; }
  recipients() { return [this]; }
}

/** Tugun (composite): ichida foydalanuvchilar va/yoki boshqa guruhlar. */
class Group extends Recipient {
  constructor(name) {
    super(name);
    this.children = [];
  }
  add(child) {
    this.children.push(child);
    return this;
  }
  recipients() {
    // Rekursiv yig'ish — Composite'ning asosiy kuchi
    return this.children.reduce((acc, child) => acc.concat(child.recipients()), []);
  }
}

/** Nom bo'yicha qabul qiluvchini topish uchun registr. */
class RecipientRegistry {
  constructor() {
    this.map = new Map();
  }
  register(...items) {
    for (const item of items) this.map.set(item.getName(), item);
    return this;
  }
  resolve(name) {
    return this.map.get(name) || null;
  }
  names() {
    return Array.from(this.map.keys());
  }
}

/**
 * Demo ma'lumotlar: bir nechta foydalanuvchi va ichma-ich guruhlar.
 * Bu yerda «3-kurs» -> «301-guruh» / «302-guruh» tuzilmasi modellashtirilgan.
 */
function createDefaultRegistry() {
  const ali   = new User('Ali',   '+998901112233', 'ali_dev');
  const vali  = new User('Vali',  '+998907778899', 'vali_uz');
  const hasan = new User('Hasan', '+998935554466', 'hasan_bek');
  const husan = new User('Husan', '+998971234567', 'husan');
  const olim  = new User('Olim',  '+998909876543', 'olim_js');

  const g301 = new Group('301-guruh').add(ali).add(vali);
  const g302 = new Group('302-guruh').add(hasan).add(husan);
  const kurs3 = new Group('3-kurs').add(g301).add(g302);
  const all = new Group('hammaga').add(kurs3).add(olim);

  const registry = new RecipientRegistry();
  registry.register(ali, vali, hasan, husan, olim, g301, g302, kurs3, all);
  return registry;
}

module.exports = {
  Recipient,
  User,
  Group,
  RecipientRegistry,
  createDefaultRegistry,
};
