import '../channels/base.dart';
import '../locales/factories.dart';
import 'base.dart';
import 'notification_type.dart';

// Bridge abstraksiyasining kengaytmalari (Refined Abstraction).
// Har bir tur til fabrikasidan faqat o'z shablonini oladi va istalgan kanal
// bilan ishlaydi: `AlertNotification(TelegramChannel(), UzFactory())`.

class AlertNotification extends Notification {
  AlertNotification(super.channel, super.locale);

  @override
  NotificationType get type => NotificationType.alert;

  @override
  AlertTemplate createTemplate() => locale.createAlertTemplate();
}

class ReminderNotification extends Notification {
  ReminderNotification(super.channel, super.locale);

  @override
  NotificationType get type => NotificationType.reminder;

  @override
  ReminderTemplate createTemplate() => locale.createReminderTemplate();
}

class PromoNotification extends Notification {
  PromoNotification(super.channel, super.locale);

  @override
  NotificationType get type => NotificationType.promo;

  @override
  PromoTemplate createTemplate() => locale.createPromoTemplate();
}

/// Turga mos bildirishnoma obyektini yaratadi.
Notification createNotification(
  NotificationType type,
  Channel channel,
  LocaleFactory locale,
) =>
    switch (type) {
      NotificationType.alert => AlertNotification(channel, locale),
      NotificationType.reminder => ReminderNotification(channel, locale),
      NotificationType.promo => PromoNotification(channel, locale),
    };
