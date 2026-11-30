# NotifyHub: bildirishnomalar xizmati (Dart)

Laboratoriya ishi №1. Bildirishnomalarni tarqatish xizmatini modellashtiruvchi konsol ilova.
Telegram va SMS **imitatsiya qilinadi**: haqiqiy tarmoq so'rovlari yo'q.

## Ishga tushirish

```bash
dart pub get
dart run bin/main.dart
```

Talab: Dart SDK 3.0 yoki yangiroq.

## Loyiha tuzilmasi

```
notifyhub/
├── bin/main.dart                       # konsol menyusi (faqat NotifyHub Facade'ni biladi)
├── lib/
│   ├── core/
│   │   ├── hub.dart                    # Facade (bonus)
│   │   ├── history.dart                # Singleton
│   │   ├── builder.dart                # Builder (bonus)
│   │   ├── templates.dart              # Prototype (bonus)
│   │   └── util.dart                   # sana formatlash
│   ├── notifications/
│   │   ├── kind.dart                   # NotificationKind enum
│   │   ├── base.dart                   # Notification (Bridge abstraksiyasi)
│   │   └── types.dart                  # Alert, Reminder, Promo
│   ├── channels/
│   │   ├── channel.dart                # Channel (Bridge realizatsiyasi)
│   │   ├── console.dart, file.dart, telegram.dart
│   │   ├── sms_adapter.dart            # Adapter + LegacySmsGateway
│   │   └── channel_factory.dart        # Factory Method (bonus)
│   ├── locales/factories.dart          # Abstract Factory
│   ├── decorators/message_decorators.dart   # Decorator
│   └── recipients/recipients.dart      # Composite (bonus)
├── docs/HIMOYA.md                      # himoya savollariga javoblar
└── README.md
```

## Patternlar ro'yxati

| # | Pattern | Fayl | Tizimdagi vazifasi |
|---|---|---|---|
| 1 | **Bridge** | `notifications/base.dart`, `channels/channel.dart` | Tur (Alert/Reminder/Promo) va kanal (Console/File/Telegram/SMS) mustaqil rivojlanadi |
| 2 | **Abstract Factory** | `locales/factories.dart` | Bitta til uchun mos shablonlar oilasi, tillar aralashmaydi |
| 3 | **Decorator** | `decorators/message_decorators.dart` | Timestamp, Signature, Encrypt, Urgent: istalgan tartibda |
| 4 | **Adapter** | `channels/sms_adapter.dart` | O'zgartirib bo'lmaydigan `LegacySmsGateway` ni `Channel` ga moslaydi |
| 5 | **Singleton** | `core/history.dart` | Yagona tarix va statistika |
| B1 | **Composite** | `recipients/recipients.dart` | `User` va `Group` (guruh ichida guruh), rekursiv yuborish |
| B2 | **Builder** | `core/builder.dart` | Bildirishnomani zanjir bilan yig'adi |
| B3 | **Prototype** | `core/templates.dart` | Saqlangan shablondan `clone()` |
| B4 | **Facade** | `core/hub.dart` | `send()`, `showHistory()`, `showStats()` |
| B5 | **Factory Method** | `channels/channel_factory.dart` | `ChannelFactory.create("telegram")` |

## Patternlar qanday bog'langan

`NotifyHub.send()` -> `NotificationBuilder.build()`:
1. **Abstract Factory** tanlangan til uchun shablonni matnga qo'llaydi;
2. **Decorator** lar ko'rsatilgan tartibda xabarni o'raydi;
3. **Factory Method** kanalni nomi bo'yicha yaratadi (SMS bo'lsa, **Adapter** orqali);
4. **Bridge**: tanlangan tur klassi shu kanal bilan yaratiladi;
5. `deliver()` **Composite** qabul qiluvchini foydalanuvchilarga yoyadi va har bir natijani **Singleton** tarixga yozadi.

## Eslatmalar

- `Channel.send(recipient, text, kind)`: topshiriqdagi `send(recipient, text)` ga `kind` qo'shilgan, chunki Adapter turni `priority_code` ga aylantirishi kerak.
- `Channel.addressOf(user)`: har bir kanal manzilni o'zi tanlaydi (SMS: telefon, Telegram: `@username`), shuning uchun yangi kanal boshqa klasslarni o'zgartirmaydi.
- Dekoratorlar berilgan tartibda qo'llanadi: `encrypt` oxirida bo'lsa, imzo va vaqt ham shifrlanadi.
- Xatolarni ko'rsatish uchun demo ma'lumotda Dilnozaning telefoni noto'g'ri (SMS 400 qaytaradi), Sardorda Telegram yo'q.
- File kanali `notifyhub_log.txt` ga yozadi.

## Demo qabul qiluvchilar

`Ali`, `Vali`, `Sardor`, `Dilnoza`, `301-guruh` (Ali, Vali), `302-guruh` (Sardor, Dilnoza), `3-kurs` (ikkala guruh).
