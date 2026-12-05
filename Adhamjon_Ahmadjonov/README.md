# NotifyHub — bildirishnomalar xizmati (Laboratoriya ishi №1)

Konsol OOP ilovasi (Python 3.8+, tashqi kutubxonasiz). Telegram va SMS **imitatsiya** qilinadi.

## Ishga tushirish
```
python main.py          # konsol menyusi
python main.py --demo   # avtomatik demo
python tests/test_notifyhub.py   # 11 ta test
```

## Patternlar ro'yxati

| # | Pattern | Fayl | Nima uchun ishlatilgan |
|---|---------|------|------------------------|
| 1 | **Bridge** (majburiy) | `notifications/base.py`, `channels/base.py` | Tur (Alert/Reminder/Promo) va kanal (Console/File/Telegram/SMS) mustaqil: 3+4=7 klass, 3×4=12 o'rniga |
| 2 | **Abstract Factory** (majburiy) | `locales/factories.py` | Har til uchun o'zaro mos 3 shablon oilasi; tillar aralashmaydi |
| 3 | **Decorator** (majburiy) | `decorators/message_decorators.py` | Timestamp/Signature/Encrypt/Urgent — istalgan tartib va miqdorda |
| 4 | **Adapter** (majburiy) | `channels/sms_adapter.py` | `LegacySmsGateway` (o'zgartirib bo'lmaydi) → `Channel` interfeysi |
| 5 | **Singleton** (majburiy) | `core/history.py` | Yagona tarix va statistika |
| 6 | Composite (bonus) | `recipients/recipients.py` | User/Group daraxti, rekursiv yuborish |
| 7 | Builder (bonus) | `core/builder.py` | Zanjirli yaratish + validatsiya |
| 8 | Prototype (bonus) | `Notification.clone()`, `NotifyHub.templates` | «Haftalik eslatma» kabi shablonlarni nusxalash |
| 9 | Facade (bonus) | `core/hub.py` | `send()`, `show_history()`, `show_stats()` |
| 10 | Factory Method (bonus) | `channels/factory.py` | `ChannelFactory.create("telegram")` |

## Patternlar qanday bog'langan
`main.py → NotifyHub (Facade) → NotificationBuilder (Builder) → Notification (Bridge) ⟷ Channel`;
Notification shablonni `LocaleFactory` (Abstract Factory) dan oladi, `compose()` da Decorator'lar bilan o'raydi,
`recipient.users()` (Composite) bo'yicha yuboradi va natijani `NotificationHistory` (Singleton) ga yozadi.
SMS kanali — Adapter, kanallar nom bo'yicha Factory Method orqali yaratiladi.

## Tuzilma
```
notifyhub/
├── main.py
├── core/ (hub.py, history.py, builder.py)
├── notifications/ (base.py, types.py)
├── channels/ (base.py, console.py, file.py, telegram.py, sms_adapter.py, factory.py)
├── locales/factories.py
├── decorators/message_decorators.py
├── recipients/recipients.py
├── tests/test_notifyhub.py
└── README.md
```

## Demo ma'lumotlar
`3-kurs` → `301-guruh` (Ali, Vali), `302-guruh` (Sardor, Dilnoza). Dilnozada telefon yo'q — SMS xatosi (400) demosi.

## Himoya uchun javoblar
1. **Bridge vs meros:** merosda har kombinatsiya uchun klass kerak (`TelegramAlert`, `SmsReminder`…): 3 tur × 4 kanal = **12** klass, yangi kanal = +3 klass. Bridge bilan 3 + 4 = **7**, yangi kanal = +1 klass.
2. **Abstract Factory vs Factory Method:** bizga bitta obyekt emas, o'zaro mos **obyektlar oilasi** (alert+reminder+promo bir tilda) kerak. Abstract Factory tillar aralashishini oldini oladi.
3. **Decorator vs flaglar:** flaglar `Notification` ni shishiradi (Open/Closed buziladi), tartibni boshqarib bo'lmaydi. Decorator'lar mustaqil, istalgan tartib/miqdorda, yangisi qo'shilganda eski kod o'zgarmaydi.
4. **Nega LegacySmsGateway o'zgarmaydi:** u tashqi kutubxona — yangilanishda o'zgarishlar yo'qoladi, boshqa loyihalar ham foydalanadi. Moslashtirish uchun Adapter yoziladi.
5. **Singleton kamchiliklari:** global holat, testlash qiyin (testlar orasida holat qoladi — `clear()` kerak), yashirin bog'liqlik, ko'p oqimli muhitda sinxronizatsiya muammosi, SRP buziladi. Bog'liqlikni konstruktor orqali berish (DI) mumkin bo'lsa ishlatmaslik kerak.
