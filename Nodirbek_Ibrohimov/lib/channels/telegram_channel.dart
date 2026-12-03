import '../notifications/notification_kind.dart';
import '../recipients/recipient.dart';
import 'channel.dart';

// Imitatsiya: tarmoqqa so'rov yuborilmaydi
class TelegramChannel implements Channel {
  @override
  String get name => 'telegram';

  @override
  bool send(User recipient, String text, {required NotificationKind kind}) {
    final username = recipient.telegram;
    if (username == null) return false;

    print('[TELEGRAM, kimga: $username] $text');
    return true;
  }
}
