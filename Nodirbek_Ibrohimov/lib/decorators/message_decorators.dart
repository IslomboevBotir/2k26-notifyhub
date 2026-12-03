import 'dart:convert';

import '../utils/date_format.dart';

/// Decorator: komponent interfeysi.
abstract interface class Message {
  String get text;
}

class PlainMessage implements Message {
  PlainMessage(this.text);

  @override
  final String text;
}

// Funksiya sifatida saqlanadi: dekoratorlar compose() paytida kiydiriladi
typedef MessageWrapper = Message Function(Message inner);

abstract class MessageDecorator implements Message {
  MessageDecorator(this.inner);

  final Message inner;
}

class TimestampDecorator extends MessageDecorator {
  TimestampDecorator(super.inner, [DateTime? at]) : at = at ?? DateTime.now();

  final DateTime at;

  @override
  String get text => '${inner.text} [${formatDateTime(at)}]';
}

class SignatureDecorator extends MessageDecorator {
  SignatureDecorator(super.inner, this.signature);

  final String signature;

  @override
  String get text => '${inner.text} $signature';
}

// Base64 — kirill va emoji'ni buzmaydi
class EncryptDecorator extends MessageDecorator {
  EncryptDecorator(super.inner);

  @override
  String get text => base64Encode(utf8.encode(inner.text));

  static String decrypt(String encoded) => utf8.decode(base64Decode(encoded));
}

class UrgentDecorator extends MessageDecorator {
  UrgentDecorator(super.inner);

  @override
  String get text => '${inner.text.toUpperCase()}';
}
