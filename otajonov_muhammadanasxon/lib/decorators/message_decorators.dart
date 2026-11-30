import 'dart:convert';
import '../core/util.dart';


abstract class Message {
  String get text;
}

class PlainMessage implements Message {
  @override
  final String text;
  PlainMessage(this.text);
}

abstract class MessageDecorator implements Message {
  final Message inner;
  MessageDecorator(this.inner);
}

class TimestampDecorator extends MessageDecorator {
  TimestampDecorator(super.inner);

  @override
  String get text => '${inner.text} [${formatDateTime(DateTime.now())}]';
}

class SignatureDecorator extends MessageDecorator {
  SignatureDecorator(super.inner);

  @override
  String get text => '${inner.text} — NotifyHub jamoasi';
}

class EncryptDecorator extends MessageDecorator {
  EncryptDecorator(super.inner);

  @override
  String get text => base64Encode(utf8.encode(inner.text));
}

class UrgentDecorator extends MessageDecorator {
  UrgentDecorator(super.inner);

  @override
  String get text => ' ${inner.text.toUpperCase()}';
}
