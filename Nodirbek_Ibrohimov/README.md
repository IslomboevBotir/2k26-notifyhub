# NotifyHub — bildirishnomalar xizmati

"Design Patterns" fanidan 1-laboratoriya ishi. Konsol ilovasi bildirishnomalarni
(ogohlantirish, eslatma, reklama) uch tilda yaratadi, ularni turli kanallar
(konsol, fayl, Telegram, SMS) orqali yuboradi, ustiga vaqt belgisi, imzo yoki
shifrlash qo'shadi hamda tarix va statistikani saqlaydi.

Tashqi xizmatlar imitatsiya qilinadi: Telegram va SMS xabarlari kanal belgisi
bilan konsolga chiqadi, `file` kanali esa `notifications_log.txt` ga yozadi.

Til: **Dart 3**. Tashqi paketlar ishlatilmagan, faqat `dart:io`, `dart:convert`
va `dart:typed_data`.

## Ishga tushirish

```bash
cd miniexam
dart run bin/main.dart
```

## Loyiha tuzilmasi

```text
miniexam/
├── pubspec.yaml
├── README.md
├── bin/
│   └── main.dart                    # faqat ishga tushiradi
└── lib/
    ├── menu/
    │   └── console_menu.dart        # konsol menyusi
    ├── core/
    │   └── history.dart             # Singleton
    ├── notifications/
    │   ├── notification.dart        # Bridge: abstraksiya
    │   ├── notification_types.dart  # Alert, Reminder, Promo
    │   └── notification_kind.dart   # tur enum'i (kanallar ham ishlatadi)
    ├── channels/
    │   ├── channel.dart             # Bridge: realizatsiya
    │   ├── console_channel.dart
    │   ├── file_channel.dart        # notifications_log.txt
    │   ├── telegram_channel.dart    # imitatsiya
    │   └── sms_adapter.dart         # Adapter + LegacySmsGateway
    ├── locales/
    │   └── locale_factory.dart      # Abstract Factory (uz, ru, en)
    ├── decorators/
    │   └── message_decorators.dart  # Decorator
    ├── recipients/
    │   ├── recipient.dart           # User
    │   └── contacts.dart            # foydalanuvchilar va guruhlar ro'yxati
    └── utils/
        └── date_format.dart
```

## Qo'llanilgan patternlar

| Pattern | Fayl | Tizimdagi vazifasi |
|---|---|---|
| **Bridge** | `notifications/notification.dart`, `channels/channel.dart` | Bildirishnoma turi (abstraksiya) va yetkazish kanali (realizatsiya) mustaqil. Istalgan tur istalgan kanal orqali ketadi; yangi kanal qo'shilsa, tur klasslari o'zgarmaydi. |
| **Abstract Factory** | `locales/locale_factory.dart` | `UzFactory` / `RuFactory` / `EnFactory` bitta til uchun alert, reminder, promo shablonlari va imzoni yaratadi. Bitta xabarda tillar aralashmaydi. |
| **Decorator** | `decorators/message_decorators.dart` | `Timestamp`, `Signature`, `Encrypt` (Base64), `Urgent` xabarni istalgan kombinatsiyada o'raydi. |
| **Adapter** | `channels/sms_adapter.dart` | `SmsChannelAdapter` o'zgartirib bo'lmaydigan `LegacySmsGateway.sendSms(phone, bytes, priorityCode)` ni `Channel.send()` ga moslaydi: matn → baytlar, tur → ustuvorlik (1/2/3), 200/400 → `true`/`false`. |
| **Singleton** | `core/history.dart` | `NotificationHistory` — butun dastur uchun yagona tarix; statistika (kanal, tur, xatolar) shundan hisoblanadi. |

## Patternlar qanday bog'langan

```text
console_menu.dart
   ├─ LocaleFactory.of('uz')  → UzFactory (Abstract Factory)
   ├─ 'sms'                   → SmsChannelAdapter (Adapter)
   ├─ timestamp, signature    → Decorator'lar
   │
   └─ ReminderNotification(channel: ..., locale: ...)   (Bridge)
         text = Timestamp(Signature(PlainMessage(template.render(body))))
         for (user in recipients)
             channel.send(user, text, kind)   ← Bridge → Adapter → LegacySmsGateway
             NotificationHistory().record()   ← Singleton
```

## Muhim qarorlar

- **Adapter turni qayerdan biladi?** `Channel.send` ga `kind` nomli parametri
  qo'shilgan. Ko'pchilik kanallar uni e'tiborsiz qoldiradi, SMS adapteri esa
  ustuvorlik kodini shundan hisoblaydi. Bridge shu bilan buzilmaydi.
- **Imzo tili.** Imzo ham til fabrikasidan olinadi (`LocaleFactory.signature`),
  shuning uchun inglizcha xabar ostida o'zbekcha imzo chiqmaydi.
- **Dekoratorlar tartibi.** Dekoratorlar foydalanuvchi yozgan tartibda
  kiydiriladi. Faqat `encrypt` doim oxirida turadi: aks holda `urgent` Base64
  satrini katta harfga o'tkazib, uni buzib qo'yadi.
- **Turlar orasidagi haqiqiy farq.** Har bir tur o'z shablonini fabrikadan
  tanlaydi va SMS'da o'z ustuvorligiga ega. `PromoNotification` esa reklamadan
  voz kechgan foydalanuvchilarni o'tkazib yuboradi.
- **Statistika.** "Jami yuborilgan" — barcha urinishlar soni, "Xatolar" — shundan
  muvaffaqiyatsizlari. O'tkazib yuborilgan (reklamadan voz kechgan)
  foydalanuvchilar hisobga kirmaydi.
- **Xatolarni namoyish qilish.** Demo ma'lumotlarda Javohir Tursunovda Telegram
  yo'q, Malika Yusupovaning raqami esa noto'g'ri formatda (`LegacySmsGateway`
  400 qaytaradi).

## Ishlash namunasi

```text
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Qabul qiluvchilar
0. Chiqish
> 1
Tur (alert / reminder / promo): reminder
Til (uz / ru / en): uz
Kanal (console / file / telegram / sms): sms
Kimga (ism yoki guruh): 301-guruh
Matn: Ertaga imtihon soat 9:00 da
Qo'shimchalar (timestamp, signature, encrypt, urgent): timestamp, signature
[SMS, kimga: +998901112233] Eslatma: Ertaga imtihon soat 9:00 da [20.11.2026 15:30] Hurmat bilan, NotifyHub jamoasi
[SMS, kimga: +998907778899] Eslatma: Ertaga imtihon soat 9:00 da [20.11.2026 15:30] Hurmat bilan, NotifyHub jamoasi
Yuborildi: 2 tadan 2 tasi
```

## Himoya savollariga qisqa javoblar

1. **Bridge va oddiy meros.** Meros bilan har bir juftlik uchun alohida klass
   kerak: 3 tur × 4 kanal = 12 klass, yangi kanal qo'shilsa yana +3 klass.
   Bridge bilan 3 + 4 = 7 klass, yangi kanal esa +1 klass.
2. **Nega Abstract Factory?** Factory Method bitta mahsulot yaratadi. Bizga esa
   bitta tilga tegishli bir-biriga mos mahsulotlar oilasi (3 ta shablon + imzo)
   kerak, va ular aralashib ketmasligi shart.
3. **Decorator va flaglar.** Flaglar `Notification` ichida if-else'larni
   ko'paytiradi va har bir yangi ishlov uchun klassni o'zgartirishga majbur
   qiladi (SRP va OCP buziladi). Dekoratorlar esa ish vaqtida istalgan tartibda
   birlashtiriladi, yangisi alohida klass sifatida qo'shiladi.
4. **Nega `LegacySmsGateway` o'zgartirilmaydi?** U tashqi kutubxona: manba kodi
   bizda bo'lmasligi mumkin, yangilanishda o'zgarishlarimiz o'chib ketadi, uni
   boshqa tizimlar ham ishlatadi.
5. **Singleton kamchiliklari.** Global holat va yashirin bog'liqlik paydo
   bo'ladi, testlash qiyinlashadi (holat testlar orasida saqlanib qoladi),
   ko'p oqimli muhitda muammo chiqishi mumkin. Agar kelajakda bir nechta
   nusxa kerak bo'lsa (masalan, har bir tashkilot uchun alohida tarix) yoki
   kod puxta testlanishi kerak bo'lsa, undan ko'ra Dependency Injection afzal.
