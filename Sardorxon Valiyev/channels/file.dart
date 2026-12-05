import 'dart:io';

import '../core/time_format.dart';
import '../notifications/notification_type.dart';
import '../recipients/recipients.dart';
import 'base.dart';

/// Bridge realizatsiyasi: xabarni log fayliga qo'shib yozadi.
class FileChannel implements Channel {
  FileChannel(this.file, {StringSink? out}) : _out = out ?? stdout;

  final File file;
  final StringSink _out;

  @override
  String get name => 'file';

  @override
  bool send(User recipient, String text, {required NotificationType type}) {
    final line = '[${formatDateTime(DateTime.now())}] '
        '[FILE → ${recipient.name}] $text\n';
    try {
      file.writeAsStringSync(line, mode: FileMode.append);
    } on FileSystemException {
      return false;
    }
    _out.writeln('[FILE → ${recipient.name}] '
        '${file.uri.pathSegments.last} fayliga yozildi');
    return true;
  }
}
