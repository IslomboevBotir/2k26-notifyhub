# Himoya uchun nazorat savollariga javoblar

## 1. Bridge oddiy merosdan nimasi bilan farq qiladi? Bridge bo'lmaganda nechta klass kerak bo'lardi?

Merosda har bir "tur x kanal" kombinatsiyasi alohida klass bo'ladi (`TelegramAlert`, `SmsAlert`, `FileReminder`...).
3 tur x 4 kanal = **12 klass**. Yangi kanal qo'shilsa, yana 3 ta klass, yangi tur qo'shilsa, yana 4 ta.
Bridge'da tur va kanal ikki alohida iyerarxiya: 3 + 4 = **7 klass**, bog'lanish composition orqali
(`Notification` ichida `Channel` maydoni). Yangi kanal = 1 klass, yangi tur = 1 klass, kombinatsiyalar portlamaydi.
Bundan tashqari, kanalni ish vaqtida (runtime) tanlash mumkin, merosda esa u kompilyatsiya vaqtida qotib qoladi.

## 2. Nima uchun tillar uchun Factory Method emas, Abstract Factory mos keladi?

Factory Method **bitta** mahsulot yaratadi. Bizga esa har bir til uchun **o'zaro mos obyektlar oilasi** kerak:
ogohlantirish + eslatma + reklama shablonlari bir tilda bo'lishi shart.
Abstract Factory bitta fabrikani tanlash orqali butun oilani kafolatlaydi (`UzFactory` faqat o'zbekcha shablonlar beradi),
shuning uchun bitta xabarda tillar aralashib ketishi mumkin emas. Factory Method'da har bir shablon uchun tilni alohida
tanlash kerak bo'lardi va xato qilish imkoni qolardi.

## 3. Decorator `Notification` ga `with_timestamp=True, encrypt=True` kabi flaglar qo'shishdan nimasi bilan yaxshiroq?

- **Open/Closed**: yangi imkoniyat = yangi dekorator klassi, `Notification` o'zgarmaydi. Flaglarda har safar klassni tahrirlash va `if` lar qo'shish kerak.
- **Tartib va takrorlanish**: dekoratorlarni istalgan tartibda va miqdorda qo'yish mumkin (`Encrypt(Signature(...))` va `Signature(Encrypt(...))` har xil natija beradi). Flaglarda tartib qotib qolgan.
- **Bitta mas'uliyat**: har bir dekorator bitta ishni qiladi, `Notification` esa xabarni qayta ishlash tafsilotlarini bilmaydi.
- Flaglar soni ko'paygan sari konstruktor va shartlar chigallashadi (flag explosion).

## 4. Nima uchun `LegacySmsGateway` ni bizning interfeysga moslab o'zgartirib bo'lmaydi?

U tashqi kutubxona: manba kodiga ruxsat yo'q, yoki kutubxona yangilanganda bizning o'zgarishlarimiz yo'qoladi.
Boshqa loyihalar ham shu klassdan foydalanishi mumkin, o'zgartirish ularni buzadi (Open/Closed).
Shuning uchun **Adapter** yozamiz: u o'rab turadi va farqlarni (matn -> bytes, tur -> priority_code, 200/400 -> bool) o'zi hal qiladi.
Shlyuz o'zgarsa, faqat adapter tuzatiladi.

## 5. Singleton'ning kamchiliklari qanday? Qachon ishlatmaslik kerak?

Kamchiliklari:
- **Global holat**: har qayerdan o'zgartirish mumkin, bog'liqliklar yashirin bo'lib qoladi.
- **Test qilish qiyin**: testlar orasida holat saqlanadi, uni mock bilan almashtirish qiyin.
- **Qattiq bog'lanish**: klasslar `NotificationHistory()` ga to'g'ridan-to'g'ri bog'lanadi (Dependency Injection o'rniga).
- Ko'p oqimli (multi-thread) muhitda sinxronizatsiya muammolari bo'lishi mumkin. Dart'da isolate'lar xotirani bo'lishmaydi, shuning uchun har bir isolate'da alohida nusxa bo'ladi.
- Bitta mas'uliyat printsipini buzishi mumkin (o'zini yaratish + biznes mantiq).

Qachon ishlatmaslik: yagona nusxa haqiqiy talab bo'lmasa; obyekt holatini testda almashtirish kerak bo'lsa;
konfiguratsiya yoki bog'liqlikni konstruktor orqali berish mumkin bo'lsa (DI konteyner bunga yaxshiroq).
Bizning holda tarix butun dastur uchun yagona bo'lishi kerak, shuning uchun mos, lekin katta loyihada DI afzal.
