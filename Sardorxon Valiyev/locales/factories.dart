// ============================================================================
// ABSTRACT FACTORY — tillar bo'yicha shablonlar to'plami.
//
// Nima uchun: xabar uchta turdagi shablon (alert, reminder, promo) va imzodan
// iborat. Ular bitta tilga tegishli bo'lishi shart. `LocaleFactory` bitta til
// uchun o'zaro mos obyektlar OILASINI yaratadi. `Notification` faqat bitta
// fabrikani oladi, shuning uchun bitta xabarda o'zbekcha shablon bilan ruscha
// imzo aralashib qolishi mumkin emas. Yangi til qo'shish uchun bitta yangi
// fabrika va uning shablonlarini yozish kifoya, qolgan kod o'zgarmaydi.
// ============================================================================

/// Barcha shablonlar uchun umumiy interfeys.
abstract interface class MessageTemplate {
  String render(String text);
}

/// Oila a'zolari: har bir til uchun shu uch mahsulot yaratiladi.
abstract interface class AlertTemplate implements MessageTemplate {}

abstract interface class ReminderTemplate implements MessageTemplate {}

abstract interface class PromoTemplate implements MessageTemplate {}

/// Abstract Factory interfeysi.
abstract interface class LocaleFactory {
  /// Til kodi: `uz`, `ru` yoki `en`.
  String get code;

  AlertTemplate createAlertTemplate();
  ReminderTemplate createReminderTemplate();
  PromoTemplate createPromoTemplate();

  /// `SignatureDecorator` ishlatadigan imzo. U ham shu tildagi oilaga kiradi.
  String get signature;
}

// ----------------------------------------------------------------- O'zbekcha

class UzAlertTemplate implements AlertTemplate {
  const UzAlertTemplate();
  @override
  String render(String text) => '⚠️ DIQQAT: $text';
}

class UzReminderTemplate implements ReminderTemplate {
  const UzReminderTemplate();
  @override
  String render(String text) => '🔔 Eslatma: $text';
}

class UzPromoTemplate implements PromoTemplate {
  const UzPromoTemplate();
  @override
  String render(String text) => '🎁 Aksiya: $text';
}

class UzFactory implements LocaleFactory {
  const UzFactory();
  @override
  String get code => 'uz';
  @override
  AlertTemplate createAlertTemplate() => const UzAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => const UzReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => const UzPromoTemplate();
  @override
  String get signature => 'NotifyHub jamoasi';
}

// -------------------------------------------------------------------- Ruscha

class RuAlertTemplate implements AlertTemplate {
  const RuAlertTemplate();
  @override
  String render(String text) => '⚠️ ВНИМАНИЕ: $text';
}

class RuReminderTemplate implements ReminderTemplate {
  const RuReminderTemplate();
  @override
  String render(String text) => '🔔 Напоминание: $text';
}

class RuPromoTemplate implements PromoTemplate {
  const RuPromoTemplate();
  @override
  String render(String text) => '🎁 Акция: $text';
}

class RuFactory implements LocaleFactory {
  const RuFactory();
  @override
  String get code => 'ru';
  @override
  AlertTemplate createAlertTemplate() => const RuAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => const RuReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => const RuPromoTemplate();
  @override
  String get signature => 'Команда NotifyHub';
}

// ------------------------------------------------------------------ Inglizcha

class EnAlertTemplate implements AlertTemplate {
  const EnAlertTemplate();
  @override
  String render(String text) => '⚠️ ATTENTION: $text';
}

class EnReminderTemplate implements ReminderTemplate {
  const EnReminderTemplate();
  @override
  String render(String text) => '🔔 Reminder: $text';
}

class EnPromoTemplate implements PromoTemplate {
  const EnPromoTemplate();
  @override
  String render(String text) => '🎁 Promo: $text';
}

class EnFactory implements LocaleFactory {
  const EnFactory();
  @override
  String get code => 'en';
  @override
  AlertTemplate createAlertTemplate() => const EnAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => const EnReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => const EnPromoTemplate();
  @override
  String get signature => 'NotifyHub team';
}

/// Mavjud fabrikalar, til kodi bo'yicha.
const Map<String, LocaleFactory> localeFactories = {
  'uz': UzFactory(),
  'ru': RuFactory(),
  'en': EnFactory(),
};
