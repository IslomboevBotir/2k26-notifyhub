// ============================================================================
// DECORATOR — xabarni qo'shimcha qayta ishlash.
//
// Nima uchun: vaqt, imzo, shifrlash va shoshilinchlik belgisi bir-biridan
// mustaqil qo'shimchalar. Ularni istalgan tartibda va istalgan miqdorda
// qo'llash kerak. `Notification` ga `withTimestamp`, `encrypt` kabi flaglar
// qo'shsak, `if` lar ko'payib ketadi va tartibni boshqarib bo'lmaydi.
// Decorator bilan har bir qo'shimcha alohida klass bo'ladi va ular bir-birini
// o'raydi: `SignatureDecorator(TimestampDecorator(TextMessage("...")))`.
// ============================================================================

import 'dart:convert';

import '../core/time_format.dart';

/// Component: o'ralishi mumkin bo'lgan har qanday xabar.
abstract interface class Message {
  String get content;
}

/// Concrete component: shablondan o'tgan oddiy matn.
class TextMessage implements Message {
  const TextMessage(this.content);

  @override
  final String content;
}

/// Barcha dekoratorlar uchun asos. Ichki xabarni saqlaydi.
abstract class MessageDecorator implements Message {
  const MessageDecorator(this.inner);

  final Message inner;
}

/// Sana va vaqt qo'shadi: `... [07.11.2026 15:30]`.
class TimestampDecorator extends MessageDecorator {
  TimestampDecorator(super.inner, {DateTime? time})
      : time = time ?? DateTime.now();

  final DateTime time;

  @override
  String get content => '${inner.content} [${formatDateTime(time)}]';
}

/// Imzo qo'shadi: `... — NotifyHub jamoasi`.
/// Imzo matni tanlangan tilning `LocaleFactory` sidan olinadi.
class SignatureDecorator extends MessageDecorator {
  const SignatureDecorator(super.inner, this.signature);

  final String signature;

  @override
  String get content => '${inner.content} — $signature';
}

/// Matnni Base64 bilan kodlaydi. Kirill harflari va emoji'lar ham buzilmasligi
/// uchun Sezar shifri o'rniga UTF-8 + Base64 tanlangan.
class EncryptDecorator extends MessageDecorator {
  const EncryptDecorator(super.inner);

  @override
  String get content => base64.encode(utf8.encode(inner.content));

  /// Qabul qiluvchi tomonda matnni qayta tiklash uchun.
  static String decrypt(String encoded) => utf8.decode(base64.decode(encoded));
}

/// Matnni katta harflarga o'tkazadi va 🔴 belgisini qo'shadi.
class UrgentDecorator extends MessageDecorator {
  const UrgentDecorator(super.inner);

  @override
  String get content => '🔴 ${inner.content.toUpperCase()}';
}

/// Menyu, Builder va Prototype ishlatadigan qo'shimcha nomlari.
enum Extra { timestamp, signature, encrypt, urgent }

/// Qo'shimchalarni foydalanuvchi yozgan tartibda qo'llaydi.
/// Ro'yxatdagi birinchi element eng ichki o'ram bo'ladi.
///
/// Tartib muhim: `encrypt` dan keyin `urgent` yoki `signature` qo'yilsa, ular
/// shifrlangan matn ustiga qo'shiladi. Shuning uchun `encrypt` odatda oxirida
/// yoziladi.
Message applyExtras(
  Message message,
  Iterable<Extra> extras, {
  required String signature,
  required DateTime time,
}) {
  var result = message;
  for (final extra in extras) {
    result = switch (extra) {
      Extra.timestamp => TimestampDecorator(result, time: time),
      Extra.signature => SignatureDecorator(result, signature),
      Extra.encrypt => EncryptDecorator(result),
      Extra.urgent => UrgentDecorator(result),
    };
  }
  return result;
}
