# NotifyHub

NotifyHub — bildirishnomalarni turli tillar va kanallar orqali yuboruvchi konsol ilovasi.

## Ishga tushirish

```bash
npm install
npm run dev
```

## Patternlar

- **Bridge:** `Notification` abstraksiyasi va `Channel` realizatsiyasi mustaqil birlashadi.
- **Abstract Factory:** `Uzbek`, `Russian`, `English` fabrikalari til bo‘yicha mos shablonlar oilasini yaratadi.
- **Decorator:** xabarni timestamp, signature, encrypt va urgent dekoratorlari bilan qayta ishlaydi.
- **Adapter:** `SmsAdapter` legacy SMS xizmat interfeysini umumiy `Channel` interfeysiga moslaydi.
- **Singleton:** `NotificationHistory` yagona tarix va statistika obyektini saqlaydi.
- **Composite:** `RecipientGroup` ichida foydalanuvchilar va guruhlar rekursiv saqlanishi mumkin.
- **Builder:** `NotificationBuilder` notification obyektini bosqichma-bosqich quradi.
- **Factory Method:** `ChannelFactory` kanal nomi bo‘yicha kanal yaratadi.
- **Facade:** `NotifyHub` asosiy menyu uchun ichki patternlarni yashiradi.

## Menyu

1. Bildirishnoma yuborish
2. Yuborish tarixi
3. Statistika
4. Tarqatma shablonlari
0. Chiqish

## Ishlash misoli

```text
> 1
Tur (alert / reminder / promo): reminder
Til (uz / ru / en): uz
Kanal (console / file / telegram / sms): sms
Qabul qiluvchi (ism yoki guruh: 3-kurs): 3-kurs
Matn: Ertaga imtihon soat 9:00 da
Qo'shimchalar: timestamp, signature
```

Yuborilgan ma’lumotlar `notifications.log` fayliga ham yozilishi mumkin.
