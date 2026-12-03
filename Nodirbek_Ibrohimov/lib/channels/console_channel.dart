import '../notifications/notification_kind.dart';
import '../recipients/recipient.dart';
import 'channel.dart';

class ConsoleChannel implements Channel {
  @override
  String get name => 'console';

  @override
  bool send(User recipient, String text, {required NotificationKind kind}) {
    print('[CONSOLE, kimga: ${recipient.name}] $text');
    return true;
  }
}
