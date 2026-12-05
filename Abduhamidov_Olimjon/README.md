# 🧩 NotifyHub — bildirishnomalar tarqatish xizmati (JavaScript / Node.js)

Laboratoriya ishi №1. Konsol ilovasi bo'lib, **OOP dizayn patternlari** asosida
bildirishnomalarni yaratish, turli kanallar orqali yuborish, ko'p tilli
shablonlarni qo'llash va tarix/statistikani saqlashni modellashtiradi.

Haqiqiy tarmoq so'rovlari YO'Q — Telegram va SMS **imitatsiya qilinadi**.

---

## 🚀 Ishga tushirish

Talab: **Node.js 14+** (qo'shimcha kutubxona kerak emas).

```bash
cd notifyhub-js
node main.js
# yoki
npm start
```

---

## 🗂 Loyiha tuzilmasi

```
notifyhub-js/
├── package.json
├── main.js                     # konsol menyusi (FACADE bilan ishlaydi)
├── README.md
├── core/
│   ├── hub.js                  # FACADE (NotifyHub)
│   ├── history.js              # SINGLETON (NotificationHistory)
│   ├── builder.js              # BUILDER (NotificationBuilder)
│   └── templates.js            # PROTOTYPE (DistributionTemplate, TemplateStore)
├── notifications/
│   ├── base.js                 # BRIDGE abstraksiyasi (Notification)
│   └── types.js                # Alert / Reminder / Promo
├── channels/
│   ├── base.js                 # BRIDGE realizatsiyasi (Channel)
│   ├── factory.js              # FACTORY METHOD (ChannelFactory)
│   ├── console.js              # ConsoleChannel
│   ├── file.js                 # FileChannel
│   ├── telegram.js             # TelegramChannel (imitatsiya)
│   └── smsAdapter.js           # ADAPTER (+ LegacySmsGateway)
├── locales/
│   └── factories.js            # ABSTRACT FACTORY (til oilalari)
├── decorators/
│   └── messageDecorators.js    # DECORATOR (timestamp, signature, encrypt, urgent)
└── recipients/
    └── recipients.js           # COMPOSITE (User, Group)
```

---

## 🧩 Majburiy patternlar

| # | Pattern | Fayl(lar) | Vazifasi |
|---|---------|-----------|----------|
| 1 | **Bridge** | [notifications/base.js](notifications/base.js), [channels/base.js](channels/base.js) | Bildirishnoma turi (abstraksiya) va kanal (realizatsiya) mustaqil o'sadi. Yangi kanal qo'shilganda bildirishnoma klasslari o'zgarmaydi. |
| 2 | **Abstract Factory** | [locales/factories.js](locales/factories.js) | Har bir til uchun o'zaro mos shablonlar oilasi (alert + reminder + promo). Bir xabarda tillar aralashmaydi. |
| 3 | **Decorator** | [decorators/messageDecorators.js](decorators/messageDecorators.js) | Xabar ustiga istalgan tartibda/miqdorda o'ram: vaqt, imzo, shifr, urgent. |
| 4 | **Adapter** | [channels/smsAdapter.js](channels/smsAdapter.js) | "Eski" `LegacySmsGateway` ni bizning `Channel` interfeysiga moslashtiradi (text→bytes, type→priority_code, 200/400→boolean). |
| 5 | **Singleton** | [core/history.js](core/history.js) | Yagona `NotificationHistory`: tarix va statistika (kanal/tur bo'yicha, xatolar). |

## ⭐ Bonus patternlar

| Pattern | Fayl | Izoh |
|---------|------|------|
| **Composite** | [recipients/recipients.js](recipients/recipients.js) | `User` (barg) va `Group` (tugun). Guruhga yuborilgan xabar rekursiv har bir foydalanuvchiga yetadi. |
| **Builder** | [core/builder.js](core/builder.js) | `NotificationBuilder().type(...).locale(...)....build()` |
| **Prototype** | [core/templates.js](core/templates.js) | Saqlangan tarqatma shablonlari, `clone()` orqali nusxalanadi. |
| **Facade** | [core/hub.js](core/hub.js) | `send()`, `showHistory()`, `showStats()` — butun ichki tuzilmani yashiradi. |
| **Factory Method** | [channels/factory.js](channels/factory.js) | `ChannelFactory.create('telegram')` nomi bo'yicha kanal yaratadi. |

---

## 🔗 Patternlar qanday bog'langan (yuborish oqimi)

```
main.js
  └─ NotifyHub.send(req)                         # FACADE
       ├─ getLocaleFactory(locale)               # ABSTRACT FACTORY: til oilasi
       ├─ ChannelFactory.create(channel)         # FACTORY METHOD: kanal
       ├─ createNotification(type, channel)      # BRIDGE: abstraksiya + realizatsiya
       ├─ recipient.recipients()                 # COMPOSITE: guruhni ochish
       └─ har bir foydalanuvchi uchun:
            ├─ notification.prepareText(factory, text)   # shablon (Abstract Factory)
            ├─ applyDecorators(text, decorators)         # DECORATOR
            ├─ notification.send(user, text)             # BRIDGE
            │     └─ channel.send(...)  → SMS bo'lsa ADAPTER
            └─ history.record(...)                       # SINGLETON
```

---

## 📖 Foydalanish namunasi

```
========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
0. Chiqish
> 1
Tur (alert / reminder / promo): reminder
Til (uz / ru / en): uz
Kanal (console / file / telegram / sms): sms
Qabul qiluvchi (ism yoki guruh): 3-kurs
Matn: Ertaga imtihon soat 9:00 da
Qo'shimchalar (timestamp, signature, encrypt, urgent): timestamp, signature

[SMS → +998901112233] Eslatma: Ertaga imtihon soat 9:00 da [07.11.2026 15:30] — NotifyHub jamoasi
[SMS → +998907778899] Eslatma: Ertaga imtihon soat 9:00 da [07.11.2026 15:30] — NotifyHub jamoasi
[SMS → +998935554466] Eslatma: ...
[SMS → +998971234567] Eslatma: ...
✅ Yuborildi: 4 tadan 4 tasi (xato: 0)
```

Demo qabul qiluvchilar: `Ali`, `Vali`, `Hasan`, `Husan`, `Olim`,
`301-guruh` (Ali, Vali), `302-guruh` (Hasan, Husan), `3-kurs` (301 + 302), `hammaga`.

---

## ❓ Himoya savollariga qisqa javoblar

1. **Bridge oddiy merosdan nimasi bilan farq qiladi?**
   Merosda `TelegramAlert`, `SmsAlert`, `FileReminder`... kabi har bir juftlik uchun
   klass kerak (3 tur × 4 kanal = **12 klass**). Bridge'da ikki ierarxiya kompozitsiya
   orqali bog'lanadi va **3 + 4 = 7 klass** yetadi. Yangi kanal qo'shilsa, bildirishnoma
   klasslariga tegish shart emas.

2. **Nima uchun tillar uchun Factory Method emas, Abstract Factory?**
   Shablonlar **birgalikda** (bir oila sifatida) ishlatiladi. Abstract Factory oila
   butunligini kafolatlaydi — bir xabarda faqat bitta til shablonlari ishlatiladi.

3. **Decorator flag'lardan (`with_timestamp=True`, `encrypt=True`) nimasi bilan yaxshiroq?**
   - Kombinatsiyalar portlamaydi (2^N flag o'rniga o'ramlar zanjiri);
   - **Tartib** muhim bo'lganda ifodalash mumkin (avval imzo/keyin shifr ≠ teskarisi);
   - Har bir bezak alohida klass (SRP), yangisini qo'shish oson.

4. **Nima uchun `LegacySmsGateway` ni o'zgartirib bo'lmaydi?**
   U **tashqi kutubxona**: kodi bizga tegishli emas, yangilanishi mumkin, imzosini
   buzish noto'g'ri. Shuning uchun unga tegmasdan, orasiga **Adapter** qo'yiladi.

5. **Singleton'ning kamchiliklari?**
   Global holat, yashirin bog'liqliklar, test qilish qiyinligi, ko'p oqimli muhitda
   sinxronizatsiya muammosi. Faqat haqiqatan yagona global resurs kerak bo'lganda ishlatiladi.
