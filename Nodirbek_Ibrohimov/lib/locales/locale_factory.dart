abstract interface class MessageTemplate {
  String render(String text);
}

/// Abstract Factory: bitta til uchun shablonlar oilasi va imzo.
abstract class LocaleFactory {
  const LocaleFactory();

  static const codes = ['uz', 'ru', 'en'];

  static LocaleFactory of(String code) => switch (code.trim().toLowerCase()) {
        'uz' => const UzFactory(),
        'ru' => const RuFactory(),
        'en' => const EnFactory(),
        _ => throw ArgumentError(
            "Noma'lum til: \"$code\". ${codes.join(' / ')} dan birini tanlang.",
          ),
      };

  String get code;

  MessageTemplate createAlertTemplate();
  MessageTemplate createReminderTemplate();
  MessageTemplate createPromoTemplate();

  String get signature;
}

// uz

class UzFactory extends LocaleFactory {
  const UzFactory();

  @override
  String get code => 'uz';

  @override
  MessageTemplate createAlertTemplate() => const UzAlertTemplate();

  @override
  MessageTemplate createReminderTemplate() => const UzReminderTemplate();

  @override
  MessageTemplate createPromoTemplate() => const UzPromoTemplate();

  @override
  String get signature => 'Hurmat bilan, NotifyHub jamoasi';
}

class UzAlertTemplate implements MessageTemplate {
  const UzAlertTemplate();

  @override
  String render(String text) => 'DIQQAT: $text';
}

class UzReminderTemplate implements MessageTemplate {
  const UzReminderTemplate();

  @override
  String render(String text) => 'Eslatma: $text';
}

class UzPromoTemplate implements MessageTemplate {
  const UzPromoTemplate();

  @override
  String render(String text) => 'Aksiya: $text';
}

// ru

class RuFactory extends LocaleFactory {
  const RuFactory();

  @override
  String get code => 'ru';

  @override
  MessageTemplate createAlertTemplate() => const RuAlertTemplate();

  @override
  MessageTemplate createReminderTemplate() => const RuReminderTemplate();

  @override
  MessageTemplate createPromoTemplate() => const RuPromoTemplate();

  @override
  String get signature => 'С уважением, команда NotifyHub';
}

class RuAlertTemplate implements MessageTemplate {
  const RuAlertTemplate();

  @override
  String render(String text) => 'ВНИМАНИЕ: $text';
}

class RuReminderTemplate implements MessageTemplate {
  const RuReminderTemplate();

  @override
  String render(String text) => 'Напоминание: $text';
}

class RuPromoTemplate implements MessageTemplate {
  const RuPromoTemplate();

  @override
  String render(String text) => 'Акция: $text';
}

// en

class EnFactory extends LocaleFactory {
  const EnFactory();

  @override
  String get code => 'en';

  @override
  MessageTemplate createAlertTemplate() => const EnAlertTemplate();

  @override
  MessageTemplate createReminderTemplate() => const EnReminderTemplate();

  @override
  MessageTemplate createPromoTemplate() => const EnPromoTemplate();

  @override
  String get signature => 'Regards, NotifyHub team';
}

class EnAlertTemplate implements MessageTemplate {
  const EnAlertTemplate();

  @override
  String render(String text) => 'ATTENTION: $text';
}

class EnReminderTemplate implements MessageTemplate {
  const EnReminderTemplate();

  @override
  String render(String text) => 'Reminder: $text';
}

class EnPromoTemplate implements MessageTemplate {
  const EnPromoTemplate();

  @override
  String render(String text) => 'Special offer: $text';
}
