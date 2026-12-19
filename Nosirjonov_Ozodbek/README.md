# NotifyHub — bildirishnomalar xizmati (Python)

**Talaba:** Nosirjonov Ozodbek, 312-guruh

Laboratoriya ishi №1. Bildirishnomalarni turli kanallar (konsol, fayl, Telegram, SMS)
orqali, uch tilda (o'zbek, rus, ingliz) tarqatuvchi konsol ilova.
Tashqi xizmatlar imitatsiya qilinadi, haqiqiy tarmoq so'rovlari yuborilmaydi.

## Ishga tushirish

Python 3.9+ kerak. Tashqi kutubxonalar talab qilinmaydi.

```bash
cd Nosirjonov_Ozodbek
python main.py                    # konsol menyusi
python -m unittest discover -v    # 27 ta unit test
```

## Loyiha tuzilmasi

```
Nosirjonov_Ozodbek/
├── main.py                       # konsol menyusi (faqat Facade bilan ishlaydi)
├── core/
│   ├── hub.py                    # Facade (bonus)
│   ├── history.py                # Singleton
│   ├── builder.py                # Builder (bonus)
│   └── prototypes.py             # Prototype (bonus)
├── notifications/
│   ├── kinds.py                  # NotificationKind enum
│   ├── base.py                   # Notification — Bridge abstraksiyasi
│   └── types.py                  # Alert, Reminder, Promo
├── channels/
│   ├── base.py                   # Channel — Bridge realizatsiyasi
│   ├── console.py
│   ├── file.py
│   ├── telegram.py               # imitatsiya
│   ├── sms_adapter.py            # Adapter + LegacySmsGateway
│   └── factory.py                # Factory Method (bonus)
├── locales/
│   └── factories.py              # Abstract Factory
├── decorators/
│   └── message_decorators.py     # Decorator
├── recipients/
│   └── recipients.py             # Composite (bonus)
└── tests/
    └── test_notifyhub.py
```

## Patternlar

### Majburiy

| Pattern | Fayl | Vazifasi |
|---|---|---|
| **Bridge** | `notifications/base.py`, `channels/base.py` | Bildirishnoma turi (3 ta) va kanal (4 ta) mustaqil. Meros bilan 12 ta klass kerak bo'lardi, Bridge bilan 3 + 4 ta yetadi. Yangi kanal qo'shilganda `notifications/` o'zgarmaydi |
| **Abstract Factory** | `locales/factories.py` | `UzFactory`, `RuFactory`, `EnFactory` bitta til uchun shablonlar oilasini (alert, reminder, promo va imzo) yaratadi. Xabar bitta fabrikadan yig'ilgani uchun tillar aralashmaydi |
| **Decorator** | `decorators/message_decorators.py` | `Timestamp`, `Signature`, `Encrypt` (Base64), `Urgent` xabarni istalgan tartibda va istalgan miqdorda o'raydi |
| **Adapter** | `channels/sms_adapter.py` | `SmsChannelAdapter` o'zgartirib bo'lmaydigan `LegacySmsGateway`ni `Channel` interfeysiga moslaydi: `str → bytes`, tur → `priority_code` (1/2/3), `200/400 → True/False` |
| **Singleton** | `core/history.py` | `NotificationHistory` butun dastur uchun yagona obyekt (thread-safe). U tarixni saqlaydi va kanal, tur hamda xatolar bo'yicha statistikani hisoblaydi |

### Bonus

| Pattern | Fayl | Vazifasi |
|---|---|---|
| **Composite** | `recipients/recipients.py` | `User` va `Group`. "Barcha talabalar" → "3-kurs" → "301-guruh" → talaba. Guruhga yuborilgan xabar rekursiv tarzda har bir foydalanuvchiga yetadi. Takrorlanishlar va halqalar oldini olinadi |
| **Builder** | `core/builder.py` | `NotificationBuilder().type("alert").locale("uz").channel("sms").to(group).text("...").with_timestamp().build()` |
| **Prototype** | `core/prototypes.py` | "Haftalik eslatma" kabi shablonlar `clone()` orqali nusxalanadi. Nusxada matn yoki qabul qiluvchi o'zgaradi, asl shablon esa o'zgarmaydi |
| **Facade** | `core/hub.py` | `NotifyHub.send()`, `show_history()`, `show_stats()`. `main.py` ichki tuzilmani umuman bilmaydi |
| **Factory Method** | `channels/factory.py` | `ChannelFactory.create("telegram")` kanalni nomi bo'yicha yaratadi. Yangi kanal `register()` orqali qo'shiladi |

## Patternlar qanday bog'langan

Menyuda "1. Bildirishnoma yuborish" tanlanganda quyidagi zanjir ishlaydi:

```
main.py
  └─ NotifyHub.send()                       Facade
       └─ NotificationBuilder               Builder
            ├─ ChannelFactory.create("sms") Factory Method → SmsChannelAdapter (Adapter)
            ├─ get_locale_factory("uz")     Abstract Factory → UzFactory
            └─ build() → ReminderNotification(channel, locale, decorators)   Bridge
                 └─ send(recipient, text)
                      ├─ TemplatedMessage(UzReminderTemplate)  ← Abstract Factory mahsuloti
                      ├─ Signature(Timestamp(...))             ← Decorator
                      ├─ recipient.get_users()                 ← Composite
                      ├─ channel.send(user, text, kind)        ← Bridge → Adapter → LegacySmsGateway
                      └─ NotificationHistory().add(...)        ← Singleton
```

## Ishlash namunasi

```
========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
5. Qabul qiluvchilar
0. Chiqish
(menyuni qayta ko'rish uchun: m)
> 1
Tur (alert / reminder / promo): reminder
Til (uz / ru / en): uz
Kanal (console / file / telegram / sms): sms
Qabul qiluvchi (ism yoki guruh): 3-kurs
Matn: Ertaga imtihon soat 9:00 da
Qo'shimchalar (timestamp, signature, encrypt, urgent): timestamp, signature

[SMS → +998901112233] Eslatma: Ertaga imtihon soat 9:00 da [19.12.2026 18:55] — NotifyHub jamoasi
[SMS → +998907778899] Eslatma: Ertaga imtihon soat 9:00 da [19.12.2026 18:55] — NotifyHub jamoasi
✅ Yuborildi: 2 tadan 2 tasi
```

## Namuna ma'lumotlar

Xatolarni ko'rsatish uchun ba'zi foydalanuvchilarda kontakt ataylab yo'q yoki noto'g'ri berilgan:

- **Jasur Toshmatov**ning Telegram manzili yo'q, shuning uchun unga Telegram orqali yuborish xato beradi.
- **Dilnoza Rahimova**ning telefon raqami yo'q, unga SMS yuborish xato beradi.
- **Sardor Aliyev**ning raqami noto'g'ri (`+99890123`), SMS-shlyuz 400 kodini qaytaradi.

Bu xatolar statistikada "Xatolar" qatorida hisoblanadi.

`file` kanali xabarlarni `outbox.txt` fayliga yozadi.
