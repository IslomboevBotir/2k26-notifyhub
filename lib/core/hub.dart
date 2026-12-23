/// FACADE pattern — NotifyHub tizimiga yagona kirish nuqtasi.
///
/// Nima uchun shu yerda: bitta xabar yuborish uchun ichkarida 9 ta
/// pattern ishlaydi (Builder, Abstract Factory, Decorator, Factory Method,
/// Adapter, Bridge, Composite, Prototype, Singleton). Konsol menyusi bularning
/// birortasini ham bilishi shart emas.
///
/// Qanday muammoni hal qiladi: `bin/main.dart` faqat [NotifyHub]ning oddiy
/// metodlarini chaqiradi (`send`, `sendTemplate`, `showHistory`, ...) va
/// tayyor matn oladi. Ichki tuzilma o'zgarsa ham, menyu kodi o'zgarmaydi.
library;

import 'package:notifyhub/channels/channel_factory.dart';
import 'package:notifyhub/core/builder.dart';
import 'package:notifyhub/core/history.dart';
import 'package:notifyhub/core/presets.dart';
import 'package:notifyhub/decorators/message_decorators.dart';
import 'package:notifyhub/locales/factories.dart';
import 'package:notifyhub/notifications/notification.dart';
import 'package:notifyhub/recipients/recipients.dart';

class NotifyHub {
  NotifyHub() : _root = buildSampleDirectory() {
    _templates = TemplateRegistry(_root);
  }

  final Group _root;
  late final TemplateRegistry _templates;
  final NotificationHistory _history = NotificationHistory();

  // ---- menyu uchun ma'lumotnomalar ----------------------------------------

  List<String> get types => NotificationBuilder.types;
  List<String> get locales => LocaleFactory.codes;
  List<String> get channels => ChannelFactory.available;
  List<String> get extras => NotificationBuilder.extras;
  List<String> get templateNames => _templates.keys;

  bool hasRecipient(String name) => _root.find(name) != null;

  // ---- yuborish -----------------------------------------------------------

  /// Bildirishnoma yuboradi va natija matnini qaytaradi.
  String send({
    required String type,
    required String locale,
    required String channel,
    required String recipient,
    required String text,
    List<String> extras = const [],
  }) {
    final target = _root.find(recipient);
    if (target == null) return "❌ Qabul qiluvchi topilmadi: '$recipient'";
    try {
      final builder = NotificationBuilder()
          .type(type)
          .locale(locale)
          .channel(channel)
          .to(target)
          .text(text);
      for (final extra in extras) {
        builder.extra(extra);
      }
      return _deliver(builder.build());
    } on BuilderException catch (e) {
      return '❌ Xato: $e';
    }
  }

  /// Tayyor shablondan nusxa olib yuboradi. Bo'sh/`null` qiymat — o'zgarmaydi.
  String sendTemplate(String key, {String? text, String? recipient}) {
    final original = _templates.prototype(key);
    if (original == null) return "❌ Shablon topilmadi: '$key'";

    Recipient? newRecipient;
    if (_isGiven(recipient)) {
      newRecipient = _root.find(recipient!);
      if (newRecipient == null) {
        return "❌ Qabul qiluvchi topilmadi: '$recipient'";
      }
    }
    final copy = _templates.create(
      key,
      text: _isGiven(text) ? text!.trim() : null,
      recipient: newRecipient,
    )!;

    try {
      final result = _deliver(copy.toBuilder().build());
      return '$result\n'
          'ℹ️  Nusxa: ${copy.describe()}\n'
          "ℹ️  Asl shablon o'zgarmadi: ${original.describe()}";
    } on BuilderException catch (e) {
      return '❌ Xato: $e';
    }
  }

  String describeTemplates() {
    final lines = <String>[];
    final keys = _templates.keys;
    for (var i = 0; i < keys.length; i++) {
      lines.add('${i + 1}. ${keys[i]}\n'
          '     ${_templates.prototype(keys[i])!.describe()}');
    }
    return lines.join('\n');
  }

  // ---- ko'rish ------------------------------------------------------------

  String showHistory() => _history.describe();

  String showStats() => _history.stats().format(channels: channels, kinds: types);

  String showRecipients() => _root.describe();

  /// Topilsa — daraxt ko'rinishi, aks holda `null`.
  String? findRecipient(String name) => _root.find(name)?.describe();

  // ---- ichki yordamchilar -------------------------------------------------

  String _deliver(Notification notification) {
    final report = notification.send();
    return [
      ?_decryptionCheck(notification.message),
      _summary(report),
    ].join('\n');
  }

  /// Agar eng tashqi qatlam shifrlash bo'lsa — decrypt() ishlashini ko'rsatadi.
  String? _decryptionCheck(MessageComponent message) {
    if (message is! EncryptDecorator) return null;
    final plain = message.decrypt(message.render());
    return '🔓 Deshifrlangan ko\'rinishi: $plain';
  }

  String _summary(DeliveryReport r) {
    final icon = r.allDelivered ? '✅' : '⚠️';
    final lines = ['$icon Yuborildi: ${r.attempted} tadan ${r.delivered} tasi'];
    if (r.failed > 0) lines.add('❌ Yetkazilmadi: ${r.failed}');
    if (r.skipped > 0) {
      lines.add("⤼ O'tkazib yuborildi (reklamadan voz kechgan): ${r.skipped}");
    }
    return lines.join('\n');
  }

  bool _isGiven(String? value) => value != null && value.trim().isNotEmpty;
}
