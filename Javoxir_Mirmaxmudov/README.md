# NotifyHub

Laboratoriya ishi №1. Bildirishnomalar yuboradigan konsol dastur, Python'da yozilgan.

Telegram va SMS haqiqiy emas, ular imitatsiya qilingan: xabar konsolga chiqadi.

## Ishga tushirish

    python main.py

## Papkalar

    main.py                     menyu
    core/
        hub.py                  Facade
        history.py              Singleton
        builder.py              Builder
        prototype.py            Prototype
    notifications/
        base.py                 Notification (Bridge)
        types.py                Alert, Reminder, Promo
    channels/
        base.py                 Channel (Bridge)
        console.py
        file.py
        telegram.py
        sms_adapter.py          Adapter va LegacySmsGateway
        factory.py              Factory Method
    locales/
        factories.py            Abstract Factory
    decorators/
        message_decorators.py   Decorator
    recipients/
        recipients.py           Composite

## Patternlar

Majburiy:

- Bridge. Bildirishnoma turi (`Notification`) va kanal (`Channel`) alohida klasslarda. Har qanday tur har qanday kanal bilan ishlaydi, yangi kanal qo'shsak bildirishnoma klasslariga tegmaymiz.
- Abstract Factory. `UzFactory`, `RuFactory`, `EnFactory` bitta tilning uchta shablonini (alert, reminder, promo) beradi, shuning uchun tillar aralashib ketmaydi.
- Decorator. Timestamp, signature, encrypt (Base64) va urgent. Menyuda qaysi tartibda yozsak, shu tartibda o'raladi.
- Adapter. `LegacySmsGateway` tashqi klass, uni o'zgartirib bo'lmaydi. `SmsChannelAdapter` matnni bytes ga, turni priority_code ga, javob kodini (200/400) True/False ga o'giradi.
- Singleton. `NotificationHistory` butun dasturda bitta, tarix va statistika shu yerda.

Bonus:

- Composite. `User` va `Group`, guruh ichida guruh bo'lishi mumkin (3-kurs, 301-guruh).
- Builder. `NotificationBuilder` zanjir ko'rinishida ishlaydi.
- Prototype. Tarqatma shablonlari `clone()` bilan nusxalanadi.
- Facade. `NotifyHub` klassi `main.py` dan ichki qismlarni yashiradi.
- Factory Method. `ChannelFactory.create("telegram")`.

## Test ma'lumotlari

Foydalanuvchilar: Ali, Vali, Sardor.
Guruhlar: 301-guruh (Ali, Vali), 302-guruh (Sardor), 3-kurs (ikkala guruh).

Sardorning telefon raqami noto'g'ri va telegrami yo'q, shuning uchun unga yuborganda xato chiqadi. Statistikada xatolar shunda ko'rinadi.
