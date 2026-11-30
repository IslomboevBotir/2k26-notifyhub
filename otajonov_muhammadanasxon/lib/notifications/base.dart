import '../channels/channel.dart';
import '../core/history.dart';
import '../decorators/message_decorators.dart';
import '../recipients/recipients.dart';
import 'kind.dart';

class DeliveryResult {
  final int total;
  final int ok;
  DeliveryResult(this.total, this.ok);
}

abstract class Notification {
  final Channel channel;
  final Message message; 
  final Recipient recipient; 

  Notification(this.channel, this.message, this.recipient);

  NotificationKind get kind;


  DeliveryResult deliver() {
    final history = NotificationHistory();
    final text = message.text;
    final users = recipient.users();
    var ok = 0;
    for (final user in users) {
      final address = channel.addressOf(user);
      final success = channel.send(address, text, kind);
      history.record(kind, channel.name, user.name, text, success);
      if (success) ok++;
    }
    return DeliveryResult(users.length, ok);
  }
}
