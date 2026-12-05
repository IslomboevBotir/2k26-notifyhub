import '../decorators/message_decorators.dart';
import '../notifications/notification_type.dart';

// ============================================================================
// PROTOTYPE (bonus) — saqlangan tarqatma shablonlari.
//
// Nima uchun: «Haftalik eslatma» kabi tarqatmalar har safar bir xil tur,
// til, kanal va qo'shimchalar bilan yuboriladi. Faqat matn yoki qabul
// qiluvchi o'zgaradi. Hammasini qaytadan kiritish o'rniga tayyor namuna
// `clone()` qilinadi va nusxada kerakli maydon almashtiriladi.
// Asl shablon o'zgarmaydi, shuning uchun uni qayta-qayta ishlatish mumkin.
// ============================================================================

class BroadcastTemplate {
  BroadcastTemplate({
    required this.title,
    required this.type,
    required this.locale,
    required this.channel,
    required this.recipient,
    required this.text,
    List<Extra> extras = const [],
  }) : extras = List.unmodifiable(extras);

  final String title;
  final NotificationType type;
  final String locale;
  final String channel;

  /// Qabul qiluvchi nomi. Yuborish paytida katalogdan qidiriladi.
  final String recipient;
  final String text;
  final List<Extra> extras;

  /// Nusxa yaratadi. Faqat matn va/yoki qabul qiluvchini almashtirish mumkin.
  BroadcastTemplate clone({String? text, String? recipient}) =>
      BroadcastTemplate(
        title: title,
        type: type,
        locale: locale,
        channel: channel,
        recipient: recipient ?? this.recipient,
        text: text ?? this.text,
        extras: [...extras],
      );

  String describe() => '$title — ${type.name}/$locale/$channel → $recipient, '
      'qo\'shimchalar: ${extras.isEmpty ? "yo'q" : extras.map((e) => e.name).join(', ')}\n'
      '   Matn: $text';
}

/// Prototiplar ombori. Tashqariga faqat nusxalar beriladi.
class TemplateRegistry {
  TemplateRegistry([Iterable<BroadcastTemplate>? prototypes]) {
    for (final p in prototypes ?? _defaults()) {
      _prototypes[p.title] = p;
    }
  }

  final Map<String, BroadcastTemplate> _prototypes = {};

  List<BroadcastTemplate> get all =>
      [for (final p in _prototypes.values) p.clone()];

  BroadcastTemplate get(String title) {
    final prototype = _prototypes[title];
    if (prototype == null) {
      throw ArgumentError.value(title, 'shablon', 'Shablon topilmadi');
    }
    return prototype.clone();
  }

  static List<BroadcastTemplate> _defaults() => [
        BroadcastTemplate(
          title: 'Haftalik eslatma',
          type: NotificationType.reminder,
          locale: 'uz',
          channel: 'telegram',
          recipient: '3-kurs',
          text: 'Haftalik dars jadvalini tekshirib chiqing',
          extras: [Extra.timestamp, Extra.signature],
        ),
        BroadcastTemplate(
          title: 'Server nosozligi',
          type: NotificationType.alert,
          locale: 'en',
          channel: 'console',
          recipient: 'Adminlar',
          text: 'Server is not responding',
          extras: [Extra.urgent, Extra.timestamp],
        ),
        BroadcastTemplate(
          title: 'Yangi yil aksiyasi',
          type: NotificationType.promo,
          locale: 'ru',
          channel: 'sms',
          recipient: '301-guruh',
          text: 'Скидка 30% на все курсы до 31 декабря',
          extras: [Extra.signature],
        ),
      ];
}
