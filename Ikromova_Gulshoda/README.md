# NotifyHub

Node.js konsol bildirishnomalar xizmati.

## Ishga tushirish

```bash
npm start
```

Node.js 18 yoki yangi versiya talab qilinadi.

## Loyiha tuzilmasi

```text
Notifyhub/
├── src/
│   ├── channels/
│   │   ├── Channel.js
│   │   ├── ConsoleChannel.js
│   │   ├── FileChannel.js
│   │   ├── TelegramChannel.js
│   │   ├── LegacySmsGateway.js
│   │   └── SmsChannelAdapter.js
│   ├── core/
│   │   ├── NotificationHistory.js
│   │   ├── NotifyHub.js
│   │   └── NotificationBuilder.js
│   ├── data/
│   ├── decorators/
│   │   ├── Message.js
│   │   └── MessageDecorators.js
│   ├── locales/
│   │   └── LocaleFactories.js
│   ├── notifications/
│   │   ├── Notification.js
│   │   └── NotificationTypes.js
│   ├── recipients/
│   │   └── Recipients.js
│   └── main.js
├── package.json
├── README.md
└── .gitignore
```

## Patternlar

- **Bridge** — `Notification` va `Channel` mustaqil ierarxiyasi.
- **Abstract Factory** — `LocaleFactories.js` tilga mos shablon oilalarini yaratadi.
- **Decorator** — vaqt, imzo, shifrlash va urgent dekoratorlari.
- **Adapter** — `SmsChannelAdapter` eski SMS API-ni Channel interfeysiga moslaydi.
- **Singleton** — `NotificationHistory` yagona tarix obyektini saqlaydi.
- **Composite** — `User` va ichma-ich `Group` qabul qiluvchilarini boshqaradi.
- **Builder** — `NotificationBuilder` bildirishnomani bosqichma-bosqich yaratadi.
- **Facade** — `NotifyHub` ichki xizmatlarni oddiy send/history/statistika interfeysiga olib keladi.

## Kanal chiqishi

`file` kanali [src/data/notifications.txt](src/data/notifications.txt) fayliga yuborilgan xabarlarni qo'shib yozadi.
