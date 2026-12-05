import 'dart:io';

import '../notifications/notification_type.dart';
import '../recipients/recipients.dart';
import 'base.dart';

/// Bridge realizatsiyasi: Telegram'ga yuborishni imitatsiya qiladi.
/// Haqiqiy tarmoq so'rovi yo'q. Xabar kanal belgisi bilan konsolga chiqadi.
class TelegramChannel implements Channel {
  TelegramChannel({StringSink? out}) : _out = out ?? stdout;

  final StringSink _out;

  @override
  String get name => 'telegram';

  @override
  bool send(User recipient, String text, {required NotificationType type}) {
    final username = recipient.telegram;
    if (username == null) return false; // Telegram manzili yo'q.
    _out.writeln('[TELEGRAM → $username] $text');
    return true;
  }
}
