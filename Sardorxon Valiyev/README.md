# NotifyHub — bildirishnomalar xizmati

**Muallif:** Sardorxon Valiyev
**Guruh:** 24-310
**Ish:** Laboratoriya ishi №1
**Til:** Dart 3

NotifyHub — bildirishnomalarni tarqatadigan konsol ilova. U ogohlantirish, eslatma va reklama xabarlarini o'zbek, rus yoki ingliz tilidagi shablonda tayyorlaydi. Xabarga vaqt, imzo, shifrlash yoki shoshilinchlik belgisi qo'shiladi. Xabar konsol, fayl, Telegram yoki SMS orqali bitta odamga yoki butun guruhga yuboriladi. Barcha yuborishlar tarix va statistikaga yoziladi.

Telegram va SMS **imitatsiya qilinadi**: haqiqiy tarmoq so'rovi yo'q, xabar kanal belgisi bilan konsolga chiqadi. `file` kanali xabarlarni `notifications.log` fayliga yozadi.

## Ishga tushirish

Kerak bo'ladi: [Dart SDK](https://dart.dev/get-dart) 3.5 yoki undan yangi versiya.

```bash
cd "Sardorxon Valiyev"
dart run main.dart
```

Testlarni ishga tushirish:

```bash
dart pub get
dart test
```

## Menyu

| Bo'lim | Vazifasi |
|---|---|
| `1` Bildirishnoma yuborish | Tur, til, kanal, qabul qiluvchi, matn va qo'shimchalar so'raladi |
| `2` Tarix | Har bir yuborish urinishi: vaqt, natija (✅/❌), kanal, tur, til, kimga va matn |
| `3` Statistika | Kanal va tur bo'yicha soni, muvaffaqiyatli yuborishlar va xatolar |
| `4` Tarqatma shablonlari | Tayyor shablon nusxasini yuborish. Matn yoki qabul qiluvchini almashtirish mumkin |
| `5` Qabul qiluvchilar | Foydalanuvchilar va guruhlar daraxti |
| `0` Chiqish | |

Qabul qiluvchi sifatida katalogdagi ism yoki guruh nomini yozish mumkin: `3-kurs`, `301-guruh`, `Adminlar`, `Barchasi`, `Aziz Karimov`. Katalogda yo'q qiymat ham qabul qilinadi: `+998...` telefon raqami sifatida, `@...` Telegram nomi sifatida, boshqa matn esa oddiy ism sifatida.

Qo'shimchalar vergul bilan yoziladi va **yozilgan tartibda** qo'llanadi. Qo'shimchasiz yuborish uchun Enter bosing.

### Ishlash namunasi

```text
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
Qabul qiluvchi (ism yoki guruh): 3-kurs
Matn: Ertaga imtihon soat 9:00 da
Qo'shimchalar (timestamp, signature, encrypt, urgent) yoki Enter: timestamp, signature

[SMS → +998901112233] 🔔 Eslatma: Ertaga imtihon soat 9:00 da [05.12.2026 12:17] — NotifyHub jamoasi
[SMS → +998907778899] 🔔 Eslatma: Ertaga imtihon soat 9:00 da [05.12.2026 12:17] — NotifyHub jamoasi
[SMS → +998935556677] 🔔 Eslatma: Ertaga imtihon soat 9:00 da [05.12.2026 12:17] — NotifyHub jamoasi
⚠️ Yuborildi: 4 tadan 3 tasi
   Yetkazilmadi: Jasur Rahimov

> 3
Jami yuborilgan: 13
  console: 0 | file: 5 | telegram: 4 | sms: 4
  alert: 2 | reminder: 6 | promo: 5
  Muvaffaqiyatli: 12
  Xatolar: 1
```

Katalogdagi Jasur Rahimovning raqami (`+99890123`) ataylab noto'g'ri qoldirilgan. SMS-shlyuz unga 400 qaytaradi va bu urinish statistikada xato bo'lib ko'rinadi.

## Loyiha tuzilmasi

```text
Sardorxon Valiyev/
├── main.dart                       # Konsol menyusi (faqat NotifyHub bilan ishlaydi)
├── core/
│   ├── hub.dart                    # Facade (bonus)
│   ├── history.dart                # Singleton: tarix va statistika
│   ├── builder.dart                # Builder (bonus)
│   ├── templates.dart              # Prototype (bonus): tarqatma shablonlari
│   └── time_format.dart            # Sana formati
├── notifications/
│   ├── notification_type.dart      # alert / reminder / promo
│   ├── base.dart                   # Notification: Bridge abstraksiyasi
│   └── types.dart                  # Alert, Reminder, Promo
├── channels/
│   ├── base.dart                   # Channel: Bridge realizatsiyasi
│   ├── console.dart
│   ├── file.dart
│   ├── telegram.dart               # Imitatsiya
│   ├── legacy_sms_gateway.dart     # Tashqi kutubxona, o'zgartirilmaydi
│   ├── sms_adapter.dart            # Adapter
│   └── channel_factory.dart        # Factory Method (bonus)
├── locales/
│   └── factories.dart              # Abstract Factory
├── decorators/
│   └── message_decorators.dart     # Decorator
├── recipients/
│   ├── recipients.dart             # Composite (bonus): User, Group
│   └── directory.dart              # Boshlang'ich foydalanuvchilar va guruhlar
├── test/
│   └── notifyhub_test.dart         # Har bir pattern uchun testlar
└── pubspec.yaml
```

## Patternlar

Har bir pattern kodda izoh bilan belgilangan: qaysi pattern ekani va nima uchun ishlatilgani.

### Majburiy patternlar

| Pattern | Fayl | Tizimdagi vazifasi |
|---|---|---|
| **Bridge** | `notifications/base.dart`, `notifications/types.dart`, `channels/base.dart` | `Notification` (abstraksiya) xabar turini va shablonini biladi. Yetkazishni esa `Channel` ga (realizatsiya) topshiradi. 3 ta tur va 4 ta kanal mustaqil kengayadi: 3 + 4 = 7 ta klass, oddiy merosda esa 3 × 4 = 12 ta klass kerak bo'lardi. Yangi kanal qo'shilganda bildirishnoma klasslari o'zgarmaydi |
| **Abstract Factory** | `locales/factories.dart` | `UzFactory`, `RuFactory` va `EnFactory` bitta til uchun butun oilani beradi: alert, reminder va promo shablonlari hamda imzo. `Notification` faqat bitta fabrikani oladi, shuning uchun xabarda tillar aralashmaydi |
| **Decorator** | `decorators/message_decorators.dart` | `TimestampDecorator`, `SignatureDecorator`, `EncryptDecorator` (UTF-8 + Base64), `UrgentDecorator` xabarni istalgan tartibda va istalgan miqdorda o'raydi |
| **Adapter** | `channels/sms_adapter.dart` | `SmsChannelAdapter` o'zgartirib bo'lmaydigan `LegacySmsGateway.sendSms(phone, bytes, priorityCode)` ni `Channel.send` interfeysiga ulaydi. U matnni baytlarga, turni kodga (alert → 1, reminder → 2, promo → 3) va javob kodini (200 → `true`, 400 → `false`) aylantiradi |
| **Singleton** | `core/history.dart` | `NotificationHistory` konstruktori yopiq. `NotificationHistory()` har doim bitta obyektni qaytaradi. Menyudan va shablonlardan qilingan barcha yuborishlar bitta tarixga yoziladi, statistika shu tarixdan hisoblanadi |

### Bonus patternlar

| Pattern | Fayl | Tizimdagi vazifasi |
|---|---|---|
| **Composite** | `recipients/recipients.dart` | `User` va `Group` bir xil `Recipient` interfeysiga ega. Guruh ichida guruh bo'lishi mumkin («3-kurs» → «301-guruh», «302-guruh»). `recipient.users` hamma foydalanuvchilarni rekursiv qaytaradi va takrorlanishni olib tashlaydi |
| **Builder** | `core/builder.dart` | `NotificationBuilder().type('alert').locale('uz').channel('sms').to(group).text('...').withTimestamp().build()`. `build()` majburiy maydonlarni tekshiradi va Bridge obyektini yig'adi |
| **Prototype** | `core/templates.dart` | «Haftalik eslatma» kabi saqlangan shablonlar `clone()` qilinadi. Nusxada faqat matn yoki qabul qiluvchi almashtiriladi, asl shablon o'zgarmaydi |
| **Facade** | `core/hub.dart` | `NotifyHub` klassida `send()`, `sendTemplate()`, `showHistory()`, `showStats()`, `showRecipients()` metodlari bor. U butun ichki tuzilmani `main.dart` dan yashiradi |
| **Factory Method** | `channels/channel_factory.dart` | `ChannelFactory.create('telegram')` kanalni nomi bo'yicha yaratadi. Har bir kanalga nima kerakligini (fayl, shlyuz + adapter) faqat shu metod biladi |

### Patternlar qanday bog'langan

Bitta xabar yuborilganda patternlar quyidagi tartibda ishlaydi:

```text
main.dart (menyu)
   │
   ▼
NotifyHub.send()                                   ← Facade
   │
   ├─ resolveRecipient("3-kurs")  → Group           ← Composite
   │
   ├─ NotificationBuilder ... .build()              ← Builder
   │     ├─ ChannelFactory → SmsChannelAdapter      ← Factory Method + Adapter
   │     ├─ localeFactories['uz'] → UzFactory       ← Abstract Factory
   │     └─ ReminderNotification(channel, locale)   ← Bridge
   │
   ├─ notification.compose(text, extras)
   │     ├─ UzReminderTemplate.render()             ← Abstract Factory
   │     └─ Signature(Timestamp(TextMessage))       ← Decorator (imzo fabrikadan)
   │
   ├─ har bir user uchun: notification.sendTo()
   │     └─ channel.send() → LegacySmsGateway       ← Bridge → Adapter
   │
   └─ NotificationHistory().record()                ← Singleton
```

Menyudagi «Tarqatma shablonlari» bo'limi shu oqimni `TemplateRegistry` dan olingan nusxa bilan boshlaydi (Prototype).

## Loyihadagi qarorlar

- **`Channel.send` ga `type` ham uzatiladi.** Topshiriqdagi `send(recipient, text)` interfeysida bildirishnoma turi yo'q. Lekin SMS adapteriga u `priority_code` uchun kerak. Shuning uchun `send(recipient, text, type:)` qilindi, qolgan kanallar bu parametrni e'tiborsiz qoldiradi. `recipient` sifatida `User` obyekti uzatiladi: har bir kanal undan o'ziga kerakli manzilni oladi (SMS uchun telefon, Telegram uchun username).
- **Shifrlash uchun Base64 tanlangan.** Sezar shifri kirill harflari va emoji'larni buzadi. UTF-8 + Base64 esa ularni to'liq qaytaradi (`EncryptDecorator.decrypt`).
- **Qo'shimchalar tartibi muhim.** `encrypt` dan keyin yozilgan `urgent` yoki `signature` shifrlangan matn ustiga qo'shiladi. Shuning uchun `encrypt` odatda oxirida yoziladi.
- **Statistika har bir foydalanuvchini alohida hisoblaydi.** Guruhga yuborilgan bitta xabar 4 kishiga ketsa, statistikada 4 ta yuborish bo'lib ko'rinadi.

## Testlar

`test/notifyhub_test.dart` faylida 16 ta test bor. Ular har bir patternni alohida, Facade orqali esa to'liq oqimni tekshiradi: guruhga SMS yuborish, noto'g'ri raqamning statistikada xato bo'lib chiqishi, shablon nusxasini yuborish va faylga yozish.

```bash
dart test
```
