import 'base.dart';
import 'kind.dart';

class AlertNotification extends Notification {
  AlertNotification(super.channel, super.message, super.recipient);

  @override
  NotificationKind get kind => NotificationKind.alert;
}

class ReminderNotification extends Notification {
  ReminderNotification(super.channel, super.message, super.recipient);

  @override
  NotificationKind get kind => NotificationKind.reminder;
}

class PromoNotification extends Notification {
  PromoNotification(super.channel, super.message, super.recipient);

  @override
  NotificationKind get kind => NotificationKind.promo;
}
