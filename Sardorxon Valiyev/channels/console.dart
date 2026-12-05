import 'dart:io';

import '../notifications/notification_type.dart';
import '../recipients/recipients.dart';
import 'base.dart';

/// Bridge realizatsiyasi: xabarni to'g'ridan-to'g'ri konsolga chiqaradi.
class ConsoleChannel implements Channel {
  ConsoleChannel({StringSink? out}) : _out = out ?? stdout;

  final StringSink _out;

  @override
  String get name => 'console';

  @override
  bool send(User recipient, String text, {required NotificationType type}) {
    _out.writeln('[CONSOLE → ${recipient.name}] $text');
    return true;
  }
}
