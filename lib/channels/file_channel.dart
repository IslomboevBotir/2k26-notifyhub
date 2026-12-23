/// BRIDGE — aniq realizatsiya: fayl kanali.
///
/// Xabarni log fayliga qo'shib yozadi (append). Fayl tizimi xatosi bo'lsa,
/// `false` qaytaradi — dastur yiqilmaydi.
library;

import 'dart:io';

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/recipients/recipients.dart';

class FileChannel implements Channel {
  FileChannel({this.path = 'notifications.log'});

  final String path;

  @override
  String get name => 'file';

  @override
  bool send(User recipient, String text, {String kind = 'info'}) {
    final line = '${DateTime.now().toIso8601String()} [$kind] '
        '${recipient.name}: $text\n';
    try {
      File(path).writeAsStringSync(line, mode: FileMode.append, flush: true);
      stdout.writeln('[FILE → $path] ${recipient.name}: $text');
      return true;
    } on FileSystemException catch (e) {
      stdout.writeln('[FILE ✗ $path] yozib bo\'lmadi: ${e.message}');
      return false;
    }
  }
}
