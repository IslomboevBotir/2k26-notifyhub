import 'dart:io';

import '../notifications/notification_kind.dart';
import '../recipients/recipient.dart';
import 'channel.dart';

class FileChannel implements Channel {
  FileChannel([this.path = 'notifications_log.txt']);

  final String path;

  @override
  String get name => 'file';

  @override
  bool send(User recipient, String text, {required NotificationKind kind}) {
    final line = '${DateTime.now().toIso8601String()} | ${kind.name} | '
        '${recipient.name} | $text\n';
    try {
      File(path).writeAsStringSync(line, mode: FileMode.append);
      print('[FILE, kimga: ${recipient.name}] $path fayliga yozildi');
      return true;
    } on FileSystemException {
      return false;
    }
  }
}
