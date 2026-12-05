# NotifyHub

Bildirishnomalarni yuborish uchun konsol dasturi.

## Texnologiya

TypeScript, Node.js, OOP.

## Majburiy patternlar

1. Bridge - bildirishnoma va kanallarni ajratish.
2. Abstract Factory - til shablonlarini yaratish.
3. Decorator - xabarga qo'shimchalar qo'shish.
4. Adapter - eski SMS xizmatini moslashtirish.
5. Singleton - yagona tarix va statistika.

## Bonus patternlar

6. Composite - guruhlarga xabar yuborish.
7. Builder - xabarni bosqichma-bosqich yaratish.
8. Facade - tizimni oddiy boshqarish.

## Loyiha tuzilmasi

src/channels - yuborish kanallari
src/notifications - bildirishnomalar
src/locales - til shablonlari
src/decorators - xabar qo'shimchalari
src/recipients - foydalanuvchi va guruhlar
src/core - tarix, builder va facade
src/main.ts - asosiy menyu

## Ishga tushirish

npm install
npx tsx src/main.ts