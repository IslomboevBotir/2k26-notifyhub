import 'dart:io';
import '../notifications/kind.dart';
import '../recipients/recipients.dart';
import 'channel.dart';

class FileChannel implements Channel {
  final String path;
  FileChannel({this.path = 'notifyhub_log.txt'});

  @override
  String get name => 'file';

  @override
  String addressOf(User user) => user.name;

  @override
  bool send(String recipient, String text, NotificationKind kind) {
    try {
      File(path).writeAsStringSync('[FILE → $recipient] $text\n',
          mode: FileMode.append);
      print('[FILE → $recipient] $path ga yozildi');
      return true;
    } on FileSystemException {
      return false;
    }
  }
}
