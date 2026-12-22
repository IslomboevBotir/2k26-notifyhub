/// ABSTRACT FACTORY pattern — til bo'yicha mos shablonlar oilasi.
///
/// Nima uchun shu yerda: bitta xabar uchun bir nechta bog'liq mahsulot
/// kerak — tur shabloni (alert/reminder/promo) VA imzo. Ular albatta BIR
/// tilda bo'lishi shart: "⚠️ DIQQAT: ... — Команда NotifyHub" — xato.
///
/// Qanday muammoni hal qiladi: [LocaleFactory] butun oilani yaratadi.
/// Builder tilni bir marta tanlaydi va hamma narsani shu BITTA fabrikadan
/// oladi — tillar aralashib ketishi mumkin emas. Yangi til = bitta yangi
/// fabrika klassi; mavjud kod o'zgarmaydi.
///
/// Factory Method bitta mahsulotni yaratadi; bu yerda esa mahsulotlar
/// OILASI (3 shablon + imzo) bir-biriga mos bo'lishi kerak — shuning uchun
/// Abstract Factory.
library;

// ---------------------------------------------------------------------------
// Abstrakt mahsulotlar
// ---------------------------------------------------------------------------

abstract class MessageTemplate {
  String render(String text);
}

abstract class AlertTemplate implements MessageTemplate {}

abstract class ReminderTemplate implements MessageTemplate {}

abstract class PromoTemplate implements MessageTemplate {}

/// Prefiksli shablonlar uchun umumiy yordamchi.
mixin _Prefixed implements MessageTemplate {
  String get prefix;

  @override
  String render(String text) => '$prefix$text';
}

// ---------------------------------------------------------------------------
// O'zbekcha mahsulotlar
// ---------------------------------------------------------------------------

class UzAlertTemplate with _Prefixed implements AlertTemplate {
  @override
  String get prefix => '⚠️ DIQQAT: ';
}

class UzReminderTemplate with _Prefixed implements ReminderTemplate {
  @override
  String get prefix => 'Eslatma: ';
}

class UzPromoTemplate with _Prefixed implements PromoTemplate {
  @override
  String get prefix => '🎁 Aksiya: ';
}

// ---------------------------------------------------------------------------
// Ruscha mahsulotlar
// ---------------------------------------------------------------------------

class RuAlertTemplate with _Prefixed implements AlertTemplate {
  @override
  String get prefix => '⚠️ ВНИМАНИЕ: ';
}

class RuReminderTemplate with _Prefixed implements ReminderTemplate {
  @override
  String get prefix => 'Напоминание: ';
}

class RuPromoTemplate with _Prefixed implements PromoTemplate {
  @override
  String get prefix => '🎁 Акция: ';
}

// ---------------------------------------------------------------------------
// Inglizcha mahsulotlar
// ---------------------------------------------------------------------------

class EnAlertTemplate with _Prefixed implements AlertTemplate {
  @override
  String get prefix => '⚠️ ATTENTION: ';
}

class EnReminderTemplate with _Prefixed implements ReminderTemplate {
  @override
  String get prefix => 'Reminder: ';
}

class EnPromoTemplate with _Prefixed implements PromoTemplate {
  @override
  String get prefix => '🎁 Promo: ';
}

// ---------------------------------------------------------------------------
// Abstrakt fabrika va konkret fabrikalar
// ---------------------------------------------------------------------------

abstract class LocaleFactory {
  AlertTemplate createAlertTemplate();
  ReminderTemplate createReminderTemplate();
  PromoTemplate createPromoTemplate();
  String signature();

  static final Map<String, LocaleFactory Function()> _byCode = {
    'uz': UzFactory.new,
    'ru': RuFactory.new,
    'en': EnFactory.new,
  };

  static List<String> get codes => List.unmodifiable(_byCode.keys);

  /// Til kodi bo'yicha fabrika; noma'lum kod bo'lsa `null`.
  static LocaleFactory? forCode(String code) =>
      _byCode[code.trim().toLowerCase()]?.call();
}

class UzFactory implements LocaleFactory {
  @override
  AlertTemplate createAlertTemplate() => UzAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => UzReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => UzPromoTemplate();
  @override
  String signature() => '— NotifyHub jamoasi';
}

class RuFactory implements LocaleFactory {
  @override
  AlertTemplate createAlertTemplate() => RuAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => RuReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => RuPromoTemplate();
  @override
  String signature() => '— Команда NotifyHub';
}

class EnFactory implements LocaleFactory {
  @override
  AlertTemplate createAlertTemplate() => EnAlertTemplate();
  @override
  ReminderTemplate createReminderTemplate() => EnReminderTemplate();
  @override
  PromoTemplate createPromoTemplate() => EnPromoTemplate();
  @override
  String signature() => '— NotifyHub team';
}
