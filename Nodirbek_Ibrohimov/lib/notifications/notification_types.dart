import '../locales/locale_factory.dart';
import '../recipients/recipient.dart';
import 'notification.dart';
import 'notification_kind.dart';

class AlertNotification extends Notification {
  AlertNotification({
    required super.channel,
    required super.locale,
    required super.recipients,
    required super.body,
    super.wrappers,
  });

  @override
  NotificationKind get kind => NotificationKind.alert;

  @override
  MessageTemplate templateFrom(LocaleFactory factory) =>
      factory.createAlertTemplate();
}

class ReminderNotification extends Notification {
  ReminderNotification({
    required super.channel,
    required super.locale,
    required super.recipients,
    required super.body,
    super.wrappers,
  });

  @override
  NotificationKind get kind => NotificationKind.reminder;

  @override
  MessageTemplate templateFrom(LocaleFactory factory) =>
      factory.createReminderTemplate();
}

class PromoNotification extends Notification {
  PromoNotification({
    required super.channel,
    required super.locale,
    required super.recipients,
    required super.body,
    super.wrappers,
  });

  @override
  NotificationKind get kind => NotificationKind.promo;

  @override
  MessageTemplate templateFrom(LocaleFactory factory) =>
      factory.createPromoTemplate();

  @override
  String? skipReason(User user) =>
      user.acceptsPromo ? null : 'reklama xabarlaridan voz kechgan';
}
