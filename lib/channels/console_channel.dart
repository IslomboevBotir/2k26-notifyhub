/// BRIDGE — aniq realizatsiya: konsol kanali.
///
/// Xabarni shunchaki terminalga chiqaradi. Har doim muvaffaqiyatli.
library;

import 'dart:io';

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/recipients/recipients.dart';

class ConsoleChannel implements Channel {
  @override
  String get name => 'console';

  @override
  bool send(User recipient, String text, {String kind = 'info'}) {
    stdout.writeln('[CONSOLE → ${recipient.name}] $text');
    return true;
  }
}
