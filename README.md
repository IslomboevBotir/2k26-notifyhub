# NotifyHub — bildirishnomalar xizmati

Dizayn patternlari bo'yicha laboratoriya ishi. Dart'da, OOP yondashuvida
yozilgan **konsol** ilova: bildirishnomalarni turli turda (alert, reminder,
promo), turli tilda (uz, ru, en) va turli kanallar orqali (console, file,
telegram, sms) talabalar va o'qituvchilar guruhlariga yuboradi.

Telegram va SMS — **imitatsiya**: tarmoq so'rovi yo'q, xabar kanal belgisi
bilan konsolga chiqadi (`[SMS → +998901112233] ...`). `file` kanali xabarlarni
`notifications.log` fayliga yozadi. Faqat `dart:io` va `dart:convert`
ishlatilgan, tashqi paketlar yo'q.

## Ishga tushirish

**Terminalda** (loyiha papkasida):

```bash
dart run bin/main.dart
```

**Android Studio'da:** yuqoridagi run-konfiguratsiyalar ro'yxatidan
**NotifyHub** ni tanlab ▶ tugmasini bosing (konfiguratsiya
`.run/NotifyHub.run.xml` faylida: *Dart Command Line Application*,
`bin/main.dart`, ishchi papka — `$PROJECT_DIR$`). Menyu pastdagi *Run*
oynasida ochiladi, qiymatlarni o'sha yerga kiritasiz.

Tekshirish: `dart analyze` — xatosiz va ogohlantirishsiz.

## Menyu

```
========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
5. Qabul qiluvchilar
0. Chiqish
```

1-band ketma-ket so'raydi: tur, til, kanal, qabul qiluvchi (ism yoki guruh,
katta-kichik harf farqi yo'q), matn va qo'shimchalar (`timestamp`, `signature`,
`encrypt`, `caesar`, `urgent` — vergul yoki bo'sh joy bilan, bo'sh ham bo'lishi
mumkin). Noto'g'ri qiymat kiritilsa — qayta so'raydi; kiritish tugasa (EOF) —
dastur chiroyli yopiladi.

## Fayl tuzilmasi

```
bin/main.dart                          — konsol menyusi (faqat NotifyHub bilan)
lib/
  core/hub.dart                        — Facade: NotifyHub
  core/history.dart                    — Singleton: NotificationHistory
  core/builder.dart                    — Builder: NotificationBuilder
  core/presets.dart                    — Prototype: DistributionTemplate, TemplateRegistry
  notifications/notification.dart      — Bridge (abstraksiya) + Template Method
  notifications/types.dart             — AlertNotification, ReminderNotification, PromoNotification
  channels/channel.dart                — Bridge (realizatsiya interfeysi)
  channels/console_channel.dart        — konsol kanali
  channels/file_channel.dart           — fayl kanali
  channels/telegram_channel.dart       — Telegram imitatsiyasi
  channels/sms_adapter.dart            — Adapter: LegacySmsGateway + SmsChannelAdapter
  channels/channel_factory.dart        — Factory Method: ChannelFactory
  locales/factories.dart               — Abstract Factory: UzFactory, RuFactory, EnFactory
  decorators/message_decorators.dart   — Decorator: Timestamp, Signature, Encrypt, Urgent
  recipients/recipients.dart           — Composite: Recipient, User, Group + namuna ma'lumot
.run/NotifyHub.run.xml                 — Android Studio run-konfiguratsiyasi
```

`lib/main.dart` va `test/` — Flutter yaratgan fayllar, ularga tegilmagan.

## Patternlar jadvali

| Pattern | Fayl | Tizimdagi vazifasi |
|---|---|---|
| **Bridge** | `notifications/notification.dart`, `channels/channel.dart` | Bildirishnoma turi va yetkazish kanalini ajratadi: istalgan tur istalgan kanal bilan ishlaydi. Turlar xulqi bilan farq qiladi (alert qayta urinadi, promo voz kechganlarni o'tkazib yuboradi). |
| **Abstract Factory** | `locales/factories.dart` | Bitta tilda mos shablonlar oilasini (alert, reminder, promo + imzo) yaratadi — tillar aralashmaydi. |
| **Decorator** | `decorators/message_decorators.dart` | Xabarga vaqt, imzo, shifrlash (Base64/Sezar), "shoshilinch" belgisini istalgan tartib va miqdorda qo'shadi. |
| **Adapter** | `channels/sms_adapter.dart` | O'zgartirib bo'lmaydigan `LegacySmsGateway` (baytlar, ustuvorlik kodi, 200/400) ni `Channel` interfeysiga moslaydi. |
| **Singleton** | `core/history.dart` | Barcha yuborishlar yagona tarixga yoziladi; statistika (jami, kanal/tur bo'yicha, xatolar) shu yerdan. |
| **Composite** | `recipients/recipients.dart` | Odam va guruhlar (guruhlar guruhi ham) bir xil ishlatiladi; `getUsers()` rekursiv va takrorlarsiz. |
| **Builder** | `core/builder.dart` | Bildirishnomani zanjirli API bilan yig'adi, qo'shimchalarni chaqirilgan tartibda o'raydi, noto'g'ri ma'lumotda `BuilderException`. |
| **Prototype** | `core/presets.dart` | Tayyor tarqatma shablonlaridan nusxa oladi; nusxada faqat matn/qabul qiluvchi o'zgaradi, asl shablon o'zgarmaydi. |
| **Facade** | `core/hub.dart` | Butun tizimga oddiy kirish nuqtasi: menyu ichki klasslarni bilmaydi. |
| **Factory Method** | `channels/channel_factory.dart` | Kanalni nomi bo'yicha yaratadi; `register()` bilan yangi kanal qo'shiladi. |

## Patternlar qanday bog'langan — bitta yuborish yo'li

```
bin/main.dart  (foydalanuvchi: reminder / uz / sms / 3-kurs / timestamp,signature)
   │
   ▼
NotifyHub.send(...)                                   ── FACADE
   │  Composite daraxtdan "3-kurs" ni topadi (find)
   ▼
NotificationBuilder().type().locale().channel().to().text().extra()...build()   ── BUILDER
   ├── LocaleFactory.forCode('uz') → UzFactory        ── ABSTRACT FACTORY
   │       createReminderTemplate().render(text) → "Eslatma: ..."
   │       signature()                           → "— NotifyHub jamoasi"
   ├── Message → TimestampDecorator → SignatureDecorator   ── DECORATOR (chaqirilgan tartibda)
   └── ChannelFactory.create('sms')                   ── FACTORY METHOD
           └── SmsChannelAdapter(LegacySmsGateway)    ── ADAPTER
   ▼
ReminderNotification(channel: SmsChannelAdapter, ...) ── BRIDGE (tur + kanal)
   │  send() — template method:
   │    getUsers()      → Group.getUsers() rekursiv, takrorlarsiz   ── COMPOSITE
   │    shouldDeliver() → (promo bo'lsa acceptsPromo tekshiriladi)
   │    deliver()       → channel.send(user, text, kind: 'reminder')
   │                       → gateway.sendSms(phone, utf8 bytes, 2) → 200/400 → true/false
   │    _record()       → NotificationHistory().record(...)        ── SINGLETON
   ▼
DeliveryReport → "✅ Yuborildi: 5 tadan 4 tasi"
```

Tarqatma shablonlari (4-band) yo'li: `NotifyHub.sendTemplate()` →
`TemplateRegistry.create()` (**Prototype**, `clone`) → `toBuilder()` → yuqoridagi
yo'lning o'zi.

## Namuna ma'lumotlar va ataylab qo'yilgan xatolar

```
Barchasi
├── 3-kurs
│   ├── 301-guruh: Aziz Karimov, Dilnoza Rahimova, Jasur Toshmatov
│   └── 302-guruh: Malika Yusupova, Sardor Aliyev
├── 2-kurs
│   └── 201-guruh: Nodira Saidova, Bekzod Umarov
├── O'qituvchilar: Rustam Qodirov, Gulnora Ergasheva
└── Olimpiada ishtirokchilari: Aziz Karimov, Nodira Saidova
```

- **Jasur Toshmatov** — raqami xato (`+99890123`) → SMS shlyuzi 400 qaytaradi.
- **Malika Yusupova** — Telegram yo'q → telegram kanali `false`; alert bo'lsa
  bir marta qayta urinadi.
- **Dilnoza Rahimova**, **Bekzod Umarov** — reklamadan voz kechgan → promo
  ularni o'tkazib yuboradi.
- **Aziz** va **Nodira** ikki guruhda → "Barchasi"ga yuborilganda baribir
  bir martadan oladi (jami 9 kishi, 11 emas).

## Himoya savollariga javoblar

### 1. Bridge oddiy merosdan nimasi bilan farq qiladi?

Merosda har bir "tur + kanal" juftligi uchun alohida klass kerak:
`AlertSms`, `AlertTelegram`, `ReminderSms`, ... — **3 × 4 = 12 klass**. Yangi
kanal qo'shilsa — yana 3 ta, yangi tur qo'shilsa — yana 4 ta klass; xulq kodi
(masalan, alert'ning qayta urinishi) 4 joyda takrorlanadi.

Bridge'da ikki ierarxiya mustaqil: 3 ta tur klassi + 4 ta kanal klassi =
**3 + 4 = 7 klass**. Ular **kompozitsiya** orqali bog'lanadi
(`Notification` ichida `Channel channel` maydoni) va ish vaqtida istalgan
juftlikda birlashtiriladi. Yangi kanal = 1 klass, bildirishnoma klasslari
o'zgarmaydi. Kanal esa turlarni bilmaydi — faqat `kind` satrini oladi.

### 2. Nega tillar uchun Factory Method emas, Abstract Factory?

Factory Method **bitta** mahsulotni yaratadi. Bizga esa bitta tilga tegishli
**bir-biriga mos mahsulotlar oilasi** kerak: alert, reminder, promo shablonlari
va imzo. Agar ularni alohida fabrika metodlari bilan yaratsak, xabar
"⚠️ DIQQAT: ..." bo'lib, imzo "— Команда NotifyHub" bo'lib qolishi mumkin.
Abstract Factory'da Builder tilni bir marta tanlaydi va hammasini **bitta**
`UzFactory` / `RuFactory` / `EnFactory` obyektidan oladi — tillar aralashishi
tuzilma darajasida imkonsiz. Yangi til = bitta yangi fabrika klassi.

### 3. Decorator flaglardan (`withTimestamp: true ...`) nimasi bilan yaxshi?

- **Tartib muhim** va decorator'da u boshqariladi: `signature → encrypt` imzoni
  ham shifrlaydi, `encrypt → signature` imzoni ochiq qoldiradi. Flaglarda
  tartib qattiq kodlangan bo'ladi.
- **Bir necha marta** qo'llash mumkin (masalan, ikki marta shifrlash).
- **Open/Closed**: yangi qo'shimcha = yangi kichik klass. Flaglarda esa har
  safar asosiy `render()` metodiga yangi `if` qo'shib, uni kattalashtirib
  borish kerak.
- Har bir decorator **bitta vazifani** bajaradi va alohida test qilinadi.

### 4. Nega `LegacySmsGateway`'ni o'zgartirib bo'lmaydi?

U **tashqi (uchinchi tomon) kutubxona** sifatida qaraladi: manba kodi bizning
nazoratimizda emas, kutubxona yangilansa o'zgartirishlarimiz yo'qoladi, uni
boshqa tizimlar ham shu interfeys bilan ishlatadi, ba'zan esa faqat
kompilyatsiya qilingan holda keladi. Shuning uchun moslashtirish shlyuz
**tashqarisida** — `SmsChannelAdapter`da qilinadi: matn → UTF-8 baytlar,
`kind` → ustuvorlik kodi (alert→1, reminder→2, promo→3), 200/400 → true/false.

### 5. Singleton kamchiliklari va qachon ishlatmaslik kerak?

**Kamchiliklari:**
- Yashirin global holat: klass bog'liqligi konstruktorda ko'rinmaydi.
- Test qilish qiyin: testlar umumiy holatni bo'lishadi (shuning uchun
  `clear()` qo'shilgan), mock bilan almashtirish qiyin.
- Yagona javobgarlik tamoyilini buzadi: klass ham biznes mantiqni, ham o'z
  hayot siklini boshqaradi.
- Ko'p oqimli muhitda sinxronizatsiya talab qilishi mumkin.

**Qachon ishlatmaslik kerak:** obyekt haqiqatan ham yagona bo'lishi shart
bo'lmasa; turli kontekstlar uchun turli nusxalar kerak bo'lishi mumkin bo'lsa
(masalan, har bir foydalanuvchiga alohida tarix); faqat "qulay global
o'zgaruvchi" sifatida kerak bo'lsa. Bunday hollarda bog'liqlikni konstruktor
orqali uzatish (dependency injection) yaxshiroq.
