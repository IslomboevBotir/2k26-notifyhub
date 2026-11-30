import '../notifications/kind.dart';
import '../recipients/recipients.dart';
import 'channel.dart';

class ConsoleChannel implements Channel {
  @override
  String get name => 'console';

  @override
  String addressOf(User user) => user.name;

  @override
  bool send(String recipient, String text, NotificationKind kind) {
    print('[CONSOLE → $recipient] $text');
    return true;
  }
}
