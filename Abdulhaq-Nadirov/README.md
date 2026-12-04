# NotifyHub

Laboratoriya ishi №1. Bildirishnomalar xizmatni modellashtiruvchi konsol ilova, TypeScript (Node.js) da yozilgan.

Dastur bildirishnomalarni yaratadi (alert, reminder, promo), ularni turli kanallar orqali yuboradi (console, file, telegram, sms), uch tilda ishlaydi (uz, ru, en), xabarga vaqt, imzo, shifrlash qo'shadi va yuborilgan hamma narsani tarixda saqlaydi. Telegram va SMS haqiqiy emas, faqat imitatsiya - konsolga chiqariladi.

## Ishga tushirish

Node.js 18 yoki undan yangi versiya kerak.

```bash
npm install
npm run build
npm start
```

yoki bitta buyruq bilan: `npm run dev`

File kanali xabarlarni `outbox.txt` ga yozadi (dastur ishga tushirilgan papkada paydo boladi).

## Tuzilma

```
src/
├── main.ts                      konsol menyusi
├── core/
│   ├── hub.ts                   NotifyHub - Facade
│   ├── history.ts               NotificationHistory - Singleton
│   └── builder.ts               NotificationBuilder - Builder
├── notifications/
│   ├── base.ts                  Notification - Bridge abstraksiyasi
│   ├── types.ts                 Alert, Reminder, Promo
│   └── kind.ts                  bildirishnoma turlari
├── channels/
│   ├── base.ts                  Channel - Bridge realizatsiyasi
│   ├── console.ts
│   ├── file.ts
│   ├── telegram.ts
│   ├── sms_adapter.ts           LegacySmsGateway + SmsChannelAdapter - Adapter
│   └── factory.ts               ChannelFactory - Factory Method
├── locales/
│   └── factories.ts             UzFactory, RuFactory, EnFactory - Abstract Factory
├── decorators/
│   └── message_decorators.ts    Timestamp, Signature, Encrypt, Urgent - Decorator
├── recipients/
│   └── recipients.ts            User, Group - Composite
├── templates/
│   └── broadcast.ts             BroadcastTemplate - Prototype
└── utils/
    └── date.ts
```

## Patternlar

### Majburiy

| Pattern | Fayl | Nima uchun |
|---|---|---|
| Bridge | `notifications/base.ts`, `channels/base.ts` | Bildirishnoma turi va kanal alohida ierarxiya. `Notification` ichida `Channel` ga havola saqlanadi, shuning uchun istalgan tur istalgan kanal orqali ketadi. Yangi kanal qo'shilganda Notification klasslari o'zgarmaydi |
| Abstract Factory | `locales/factories.ts` | Har bir fabrika bitta til uchun alert/reminder/promo shablonlari va imzoni beradi. Bildirishnoma bitta fabrikadan foydalangani uchun tillar aralashib ketmaydi |
| Decorator | `decorators/message_decorators.ts` | Vaqt, imzo, shifrlash (Sezar), urgent - har biri alohida o'ram. Istalgan tartibda va istalgancha qo'yish mumkin |
| Adapter | `channels/sms_adapter.ts` | `LegacySmsGateway` o'zgartirilmaydi. `SmsChannelAdapter` matnni Buffer ga o'giradi, turni priority_code ga (alert=1, reminder=2, promo=3), 200/400 javobni true/false ga aylantiradi |
| Singleton | `core/history.ts` | `NotificationHistory.getInstance()` - butun dastur uchun bitta tarix. Har bir yuborish shu yerga yoziladi, statistika ham shundan hisoblanadi |

### Bonus

| Pattern | Fayl | Nima uchun |
|---|---|---|
| Composite | `recipients/recipients.ts` | `User` va `Group`. Guruhga yuborilgan xabar rekursiv ravishda ichidagi hamma userlarga boradi ("3-kurs" → "301-guruh", "302-guruh") |
| Builder | `core/builder.ts` | `new NotificationBuilder().type("alert").locale("uz").channel("sms").to(group).text("...").withTimestamp().build()` |
| Prototype | `templates/broadcast.ts` | Saqlangan tarqatmalar `clone()` qilinadi, nusxada matn yoki qabul qiluvchi o'zgaradi, asl shablon o'zgarmay qoladi |
| Facade | `core/hub.ts` | `NotifyHub` - `send()`, `showHistory()`, `showStats()` va h.k. `main.ts` ichki tuzilmani umuman bilmaydi |
| Factory Method | `channels/factory.ts` | `ChannelFactory.create("telegram")` nomi bo'yicha kanal yaratadi |

## Patternlar qanday bog'langan

Menyu → `NotifyHub` (Facade) → `NotificationBuilder` (Builder). Builder kanalni `ChannelFactory` dan (Factory Method), tilni `getLocaleFactory` dan (Abstract Factory) oladi va kerakli `Notification` ni yasaydi (Bridge). Yuborishda shablon render qilinadi, ustidan decoratorlar qo'yiladi, qabul qiluvchi guruh bo'lsa `getUsers()` hammani yig'ib beradi (Composite), har bir natija `NotificationHistory` ga yoziladi (Singleton). SMS kanali aslida adapter orqali eski shlyuzni chaqiradi.

## Test ma'lumotlari

Boshlang'ich qabul qiluvchilar (menyuda 5-punkt):

```
+ Hammasi
  + 3-kurs
    + 301-guruh: Aziz Karimov, Dilnoza Rahimova
    + 302-guruh: Jasur Toshmatov, Malika Yusupova
  + O'qituvchilar: Nodira Ergasheva, Bobur Aliyev
```

Jasurning telefon raqami ataylab xato kiritilgan (sms 400 qaytaradi), Malikada telegram yo'q - shunda statistikadagi xatolar soni ham tekshirilsa boladi.

## Misol

```
========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
5. Qabul qiluvchilar
0. Chiqish
> 1
Tur (alert / reminder / promo): reminder
Til (uz / ru / en): uz
Kanal (console / file / telegram / sms): sms
Qabul qiluvchi (ism yoki guruh): 301-guruh
Matn: Ertaga imtihon soat 9:00 da
Qo'shimchalar (timestamp, signature, encrypt, urgent): timestamp, signature

[SMS → +998901112233] Eslatma: Ertaga imtihon soat 9:00 da [07.11.2026 15:30] — NotifyHub jamoasi
[SMS → +998907778899] Eslatma: Ertaga imtihon soat 9:00 da [07.11.2026 15:30] — NotifyHub jamoasi
✅ Yuborildi: 2 tadan 2 tasi
```
