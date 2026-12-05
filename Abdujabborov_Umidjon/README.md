# 🧩 NotifyHub — Bildirishnomalar xizmati (TypeScript / TSX)

**NotifyHub** — banklar, internet-do'konlar va universitet portallari uchun bildirishnomalarni tarqatish tizimini modellashtiruvchi obyektga yo'naltirilgan (OOP) konsol ilovasi.

---

## 🏗️ Loyiha tuzilmasi

```text
notifyhub/
├── package.json
├── tsconfig.json
├── .gitignore
├── README.md
└── src/
    ├── index.tsx                         # Konsol menyusi (kirish nuqtasi)
    ├── core/
    │   ├── hub.tsx                       # Facade (Bonus)
    │   ├── history.tsx                   # Singleton
    │   └── builder.tsx                   # Builder (Bonus)
    ├── notifications/
    │   ├── base.tsx                      # Notification (Bridge abstraksiyasi)
    │   └── types.tsx                     # Alert, Reminder, Promo
    ├── channels/
    │   ├── base.tsx                      # Channel (Bridge realizatsiyasi)
    │   ├── console.tsx                   # Konsol kanali
    │   ├── file.tsx                      # Fayl kanali
    │   ├── telegram.tsx                  # Telegram imitatsiya kanali
    │   ├── smsAdapter.tsx                # Adapter + LegacySmsGateway
    │   └── channelFactory.tsx            # Factory Method (Bonus)
    ├── locales/
    │   └── factories.tsx                 # Abstract Factory (uz, ru, en)
    ├── decorators/
    │   └── messageDecorators.tsx         # Decorator (Timestamp, Signature, Encrypt, Urgent)
    ├── recipients/
    │   └── recipients.tsx                # Composite (User & RecipientGroup) (Bonus)
    └── templates/
        └── campaignPrototype.tsx         # Prototype (Tarqatma shablonlari) (Bonus)
```

---

## 🎯 Qo'llanilgan Design Patternlar

### Majburiy patternlar (5 ta)
1. **Bridge (`src/notifications/`, `src/channels/`)** — Bildirishnoma turlari (`AlertNotification`, `ReminderNotification`, `PromoNotification`) va yuborish kanallari (`ConsoleChannel`, `FileChannel`, `TelegramChannel`, `SmsChannelAdapter`) bir-biridan mustaqil kengaytiriladi.
2. **Abstract Factory (`src/locales/factories.tsx`)** — Tanlangan til (`UzFactory`, `RuFactory`, `EnFactory`) bo'yicha o'zaro mos shablonlar oilasini yaratadi va tillar aralashib ketishini oldini oladi.
3. **Decorator (`src/decorators/messageDecorators.tsx`)** — Xabar matniga istalgan ketma-ketlikda vaqt belgisi (`TimestampDecorator`), imzo (`SignatureDecorator`), Base64 shifrlash (`EncryptDecorator`) hamda shoshilinch belgi (`UrgentDecorator`) qo'shadi.
4. **Adapter (`src/channels/smsAdapter.tsx`)** — O'zgartirib bo'lmaydigan `LegacySmsGateway` tashqi klassini tizimning `Channel` interfeysiga moslashtiradi (matnni `Buffer` ga o'giradi, bildirishnoma turini `priorityCode` ga xaritalaydi va HTTP kodni `boolean` ga aylantiradi).
5. **Singleton (`src/core/history.tsx`)** — `NotificationHistory` klassi butun ilova bo'ylab yagona nusxada ishlaydi va barcha xabarlar tarixi hamda statistikasini markazlashgan holda yuritadi.

### Bonus patternlar (5 ta)
6. **Composite (`src/recipients/recipients.tsx`)** — Qabul qiluvchilarni daraxt ko'rinishida (`User` va ichma-ich `RecipientGroup`) tashkil qiladi va guruhga yuborilgan xabarni rekursiv tarqatadi.
7. **Builder (`src/core/builder.tsx`)** — `NotificationBuilder` murakkab bildirishnoma obyektini bosqichma-bosqich yig'adi.
8. **Prototype (`src/templates/campaignPrototype.tsx`)** — Tayyor tarqatma shablonlarini `clone()` metodi orqali nusxalab, asl nusxaga tegmasdan tahrirlash imkonini beradi.
9. **Facade (`src/core/hub.tsx`)** — `NotifyHub` klassi barcha ichki modullarni `send()`, `showHistory()`, `showStats()` kabi sodda metodlar ortiga yashiradi.
10. **Factory Method (`src/channels/channelFactory.tsx`)** — `ChannelFactory.create()` nomi bo'yicha mos kanal obyektini yaratadi.

---

## 🚀 Ishga tushirish

```bash
npm install
npm start
```
