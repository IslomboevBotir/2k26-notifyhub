# NotifyHub — bildirishnomalar xizmati

Laboratoriya ishi №1 uchun TypeScript'da yozilgan konsol ilova (topshiriq: [NotifyHub_UZ.md](NotifyHub_UZ.md) / [NotifyHub_RU.md](NotifyHub_RU.md)).

## Ishga tushirish

```bash
npm install
npm start
```

`npm run build` — `dist/` papkaga kompilyatsiya qiladi, keyin `node dist/NotifyHubRunner.js` bilan ishga tushirish mumkin.

Demo uchun oldindan tayyorlangan qabul qiluvchilar: `Aziz`, `Vali`, `Dilnoza`, `301-guruh`, `302-guruh`, `3-kurs` (`src/recipients/SeedRecipients.ts`).

## Loyiha tuzilmasi

```
src/
├── NotifyHubRunner.ts             # Runner — konsol menyusi, static main()
├── common.ts                      # umumiy turlar (NotificationType, Locale, ChannelName)
├── core/
│   ├── NotifyHub.ts                # Facade
│   ├── NotificationHistory.ts      # Singleton
│   └── NotificationBuilder.ts      # Builder
├── notifications/
│   └── Notification.ts             # Notification + Alert/Reminder/Promo (Bridge abstraksiyasi)
├── channels/
│   ├── Channel.ts                  # Channel + Console/File/Telegram (Bridge realizatsiyasi)
│   ├── SmsAdapter.ts               # LegacySmsGateway + SmsChannelAdapter (Adapter)
│   └── ChannelFactory.ts           # Factory Method
├── locales/
│   ├── LocaleTemplates.ts          # Uz/Ru/En shablonlar
│   └── LocaleFactory.ts            # Abstract Factory
├── decorators/
│   └── MessageDecorators.ts        # Decorator
├── recipients/
│   ├── Recipient.ts                # User / Group (Composite)
│   └── SeedRecipients.ts           # demo ma'lumotlar
└── templates/
    └── NotificationTemplate.ts     # NotificationTemplate + TemplateStore (Prototype)
```

## Qo'llanilgan patternlar

| Pattern | Qayerda | Vazifasi |
|---|---|---|
| **Bridge** | `notifications/Notification.ts` + `channels/Channel.ts` | Bildirishnoma turi (abstraksiya) va yuborish kanali (realizatsiya) mustaqil rivojlanadi |
| **Abstract Factory** | `locales/LocaleFactory.ts` | Har bir til uchun alert/reminder/promo shablonlari oilasini yaratadi |
| **Decorator** | `decorators/MessageDecorators.ts` | Xabarga timestamp, imzo, shifrlash, urgent belgisini istalgan tartibda qo'shadi |
| **Adapter** | `channels/SmsAdapter.ts` | O'zgarmas `LegacySmsGateway`ni `Channel` interfeysiga moslaydi |
| **Singleton** | `core/NotificationHistory.ts` | Butun dastur uchun yagona tarix/statistika obyekti |
| **Composite** (bonus) | `recipients/Recipient.ts` | `User` va `Group` — guruhga yuborish rekursiv ravishda har bir foydalanuvchiga yetadi |
| **Builder** (bonus) | `core/NotificationBuilder.ts` | Yuborish so'rovini (`SendRequest`) qadam-baqadam, fluent interfeys orqali yig'adi |
| **Prototype** (bonus) | `templates/NotificationTemplate.ts` | Saqlangan tarqatma shabloni `clone()` orqali nusxalanadi |
| **Facade** (bonus) | `core/NotifyHub.ts` | `NotifyHub.send()/showHistory()/showStats()` ichki tuzilmani `NotifyHubRunner.ts`dan yashiradi |
| **Factory Method** (bonus) | `channels/ChannelFactory.ts` | Kanal nomi bo'yicha mos `Channel` obyektini yaratadi |
