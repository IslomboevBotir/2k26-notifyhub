import '../notifications/kind.dart';
import '../recipients/recipients.dart';

abstract class Channel {
  String get name;

  String addressOf(User user);

  bool send(String recipient, String text, NotificationKind kind);
}
