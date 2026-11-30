abstract class AlertTemplate {
  String render(String text);
}

abstract class ReminderTemplate {
  String render(String text);
}

abstract class PromoTemplate {
  String render(String text);
}

abstract class LocaleFactory {
  AlertTemplate createAlertTemplate();
  ReminderTemplate createReminderTemplate();
  PromoTemplate createPromoTemplate();

  static LocaleFactory byCode(String code) {
    switch (code) {
      case 'uz':
        return UzFactory();
      case 'ru':
        return RuFactory();
      case 'en':
        return EnFactory();
      default:
        throw ArgumentError("Noma'lum til: '$code' (uz / ru / en)");
    }
  }
}

class UzAlertTemplate implements AlertTemplate {
  @override
  String render(String text) => '⚠️ DIQQAT: $text';
}

class UzReminderTemplate implements ReminderTemplate {
  @override
  String render(String text) => 'Eslatma: $text';
}

class UzPromoTemplate implements PromoTemplate {
  @override
  String render(String text) => '🎁 Aksiya: $text';
}

class UzFactory implements LocaleFactory {
  @override
  AlertTemplate createAlertTemplate() => UzAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => UzReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => UzPromoTemplate();
}

class RuAlertTemplate implements AlertTemplate {
  @override
  String render(String text) => ' ВНИМАНИЕ: $text';
}

class RuReminderTemplate implements ReminderTemplate {
  @override
  String render(String text) => 'Напоминание: $text';
}

class RuPromoTemplate implements PromoTemplate {
  @override
  String render(String text) => ' Акция: $text';
}

class RuFactory implements LocaleFactory {
  @override
  AlertTemplate createAlertTemplate() => RuAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => RuReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => RuPromoTemplate();
}

class EnAlertTemplate implements AlertTemplate {
  @override
  String render(String text) => ' ATTENTION: $text';
}

class EnReminderTemplate implements ReminderTemplate {
  @override
  String render(String text) => 'Reminder: $text';
}

class EnPromoTemplate implements PromoTemplate {
  @override
  String render(String text) => ' Promo: $text';
}

class EnFactory implements LocaleFactory {
  @override
  AlertTemplate createAlertTemplate() => EnAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => EnReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => EnPromoTemplate();
}
