/// BRIDGE — aniq realizatsiya: Telegram kanali (imitatsiya).
///
/// Haqiqiy tarmoq so'rovi yo'q: xabar konsolga "[TELEGRAM → @user]"
/// belgisi bilan chiqadi. Foydalanuvchida Telegram bo'lmasa — `false`.
library;

import 'dart:io';

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/recipients/recipients.dart';

class TelegramChannel implements Channel {
  @override
  String get name => 'telegram';

  @override
  bool send(User recipient, String text, {String kind = 'info'}) {
    final username = recipient.telegram;
    if (username == null || username.isEmpty) {
      stdout.writeln(
          "[TELEGRAM ✗ ${recipient.name}] Telegram akkaunti yo'q");
      return false;
    }
    stdout.writeln('[TELEGRAM → @$username] $text');
    return true;
  }
}
