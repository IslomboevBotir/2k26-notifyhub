/// PROTOTYPE pattern — tayyor tarqatma shablonlarini nusxalash.
///
/// Nima uchun shu yerda: ko'p tarqatmalar deyarli bir xil — faqat matn
/// yoki qabul qiluvchi o'zgaradi ("Haftalik eslatma" har hafta yangi matn
/// bilan). Har safar 6 ta sozlamani qaytadan kiritish o'rniga tayyor
/// namunadan (prototipdan) nusxa olinadi.
///
/// Qanday muammoni hal qiladi: [DistributionTemplate.clone] yangi mustaqil
/// obyekt qaytaradi — nusxada faqat kerakli maydon o'zgaradi, ASL shablon
/// esa reestrda o'zgarmay qoladi. [TemplateRegistry] prototiplarni
/// saqlaydi va ulardan nusxa beradi.
library;

import 'package:notifyhub/core/builder.dart';
import 'package:notifyhub/recipients/recipients.dart';

class DistributionTemplate {
  DistributionTemplate({
    required this.name,
    required this.type,
    required this.locale,
    required this.channel,
    required this.recipient,
    required this.text,
    List<String> extras = const [],
  }) : extras = List.unmodifiable(extras);

  final String name;
  final String type;
  final String locale;
  final String channel;
  final Recipient recipient;
  final String text;
  final List<String> extras;

  /// Nusxa: faqat [text] va/yoki [recipient] o'zgartirilishi mumkin.
  DistributionTemplate clone({String? text, Recipient? recipient}) =>
      DistributionTemplate(
        name: name,
        type: type,
        locale: locale,
        channel: channel,
        recipient: recipient ?? this.recipient,
        text: text ?? this.text,
        extras: [...extras],
      );

  /// Shablonni yuborishga tayyor Builder'ga aylantiradi.
  NotificationBuilder toBuilder() {
    final builder = NotificationBuilder()
        .type(type)
        .locale(locale)
        .channel(channel)
        .to(recipient)
        .text(text);
    for (final extra in extras) {
      builder.extra(extra);
    }
    return builder;
  }

  String describe() {
    final ext = extras.isEmpty ? "yo'q" : extras.join(', ');
    return '$type/$locale/$channel → ${recipient.name} | "$text" | '
        "qo'shimchalar: $ext";
  }
}

class TemplateRegistry {
  TemplateRegistry(Recipient root) {
    Recipient pick(String name) => root.find(name) ?? root;

    register(DistributionTemplate(
      name: 'Haftalik eslatma',
      type: 'reminder',
      locale: 'uz',
      channel: 'telegram',
      recipient: pick('3-kurs'),
      text: 'Haftalik dars jadvali yangilandi',
      extras: ['timestamp', 'signature'],
    ));
    register(DistributionTemplate(
      name: 'Server avariyasi',
      type: 'alert',
      locale: 'uz',
      channel: 'sms',
      recipient: pick("O'qituvchilar"),
      text: 'Asosiy server ishlamayapti',
      extras: ['urgent', 'timestamp'],
    ));
    register(DistributionTemplate(
      name: 'Kutubxona aksiyasi',
      type: 'promo',
      locale: 'uz',
      channel: 'console',
      recipient: pick('Barchasi'),
      text: 'Kutubxonada yangi kitoblar — 20% chegirma',
      extras: ['signature'],
    ));
  }

  final Map<String, DistributionTemplate> _prototypes = {};

  void register(DistributionTemplate prototype) =>
      _prototypes[prototype.name] = prototype;

  List<String> get keys => List.unmodifiable(_prototypes.keys);

  /// Asl prototip (faqat o'qish uchun).
  DistributionTemplate? prototype(String key) => _prototypes[key];

  /// Prototipdan nusxa oladi. Kalit noto'g'ri bo'lsa `null`.
  DistributionTemplate? create(String key, {String? text, Recipient? recipient}) =>
      _prototypes[key]?.clone(text: text, recipient: recipient);
}
