/// DECORATOR pattern — xabar matniga qo'shimchalarni qatlam-qatlam qo'shish.
///
/// Nima uchun shu yerda: xabarga vaqt belgisi, imzo, shifrlash, "shoshilinch"
/// belgisi kerak bo'lishi mumkin — istalgan kombinatsiyada va istalgan
/// TARTIBDA. Masalan, "imzo → shifrlash" imzoni ham shifrlaydi, "shifrlash →
/// imzo" esa imzoni ochiq qoldiradi.
///
/// Qanday muammoni hal qiladi: har bir kombinatsiya uchun alohida klass
/// (2^4 = 16 ta) yoki `withTimestamp: true, encrypt: true ...` kabi
/// flaglar bilan to'la `if`lar o'rniga — har bir qo'shimcha o'z klassida,
/// ular bir-birini o'rab oladi. Yangi qo'shimcha = yangi kichik klass.
library;

import 'dart:convert';

/// Component: render qilinadigan har qanday xabar.
abstract class MessageComponent {
  String render();
}

/// Concrete component: oddiy matn.
class Message implements MessageComponent {
  Message(this.text);

  final String text;

  @override
  String render() => text;
}

/// Base decorator: ichidagi komponentga ishni topshiradi.
abstract class MessageDecorator implements MessageComponent {
  MessageDecorator(this.inner);

  final MessageComponent inner;

  @override
  String render() => inner.render();
}

/// Oxiriga "[07.11.2026 15:30]" ko'rinishidagi vaqt belgisini qo'shadi.
class TimestampDecorator extends MessageDecorator {
  TimestampDecorator(super.inner, {DateTime Function()? clock})
      : _clock = clock ?? DateTime.now;

  final DateTime Function() _clock;

  @override
  String render() => '${inner.render()} [${_format(_clock())}]';

  static String _format(DateTime t) {
    String two(int n) => n.toString().padLeft(2, '0');
    return '${two(t.day)}.${two(t.month)}.${t.year} '
        '${two(t.hour)}:${two(t.minute)}';
  }
}

/// Oxiriga imzo qo'shadi (imzo matni tilga qarab Abstract Factory'dan keladi).
class SignatureDecorator extends MessageDecorator {
  SignatureDecorator(super.inner, this.signature);

  final String signature;

  @override
  String render() => '${inner.render()} $signature';
}

enum EncryptionMode { base64, caesar }

/// Matnni shifrlaydi: Base64 yoki Sezar (lotin va kirill harflari).
/// [decrypt] teskari amalni bajaradi.
class EncryptDecorator extends MessageDecorator {
  EncryptDecorator(
    super.inner, {
    this.mode = EncryptionMode.base64,
    this.shift = 3,
  });

  final EncryptionMode mode;
  final int shift;

  @override
  String render() => encrypt(inner.render());

  String encrypt(String plain) => switch (mode) {
        EncryptionMode.base64 => base64.encode(utf8.encode(plain)),
        EncryptionMode.caesar => _caesar(plain, shift),
      };

  String decrypt(String cipher) => switch (mode) {
        EncryptionMode.base64 => utf8.decode(base64.decode(cipher)),
        EncryptionMode.caesar => _caesar(cipher, -shift),
      };

  static const List<(int, int)> _alphabets = [
    (0x41, 26), // A-Z
    (0x61, 26), // a-z
    (0x410, 32), // А-Я
    (0x430, 32), // а-я
  ];

  static String _caesar(String text, int shift) {
    final out = StringBuffer();
    for (final rune in text.runes) {
      out.writeCharCode(_shiftRune(rune, shift));
    }
    return out.toString();
  }

  static int _shiftRune(int rune, int shift) {
    for (final (start, size) in _alphabets) {
      if (rune >= start && rune < start + size) {
        return start + (rune - start + shift) % size;
      }
    }
    return rune; // raqam, belgi, emoji — o'zgarmaydi
  }
}

/// Matnni katta harflarga o'tkazadi va boshiga "🔴 " qo'yadi.
class UrgentDecorator extends MessageDecorator {
  UrgentDecorator(super.inner);

  @override
  String render() => '🔴 ${inner.render().toUpperCase()}';
}
