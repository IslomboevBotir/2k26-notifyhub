import '../notifications/kind.dart';
import '../recipients/recipients.dart';
import 'channel.dart';

class TelegramChannel implements Channel {
  @override
  String get name => 'telegram';

  @override
  String addressOf(User user) =>
      user.telegram.isEmpty ? '' : '@${user.telegram}';

  @override
  bool send(String recipient, String text, NotificationKind kind) {
    if (recipient.isEmpty) return false;
    print('[TELEGRAM → $recipient] $text');
    return true;
  }
}
