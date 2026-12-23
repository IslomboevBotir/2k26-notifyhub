/// BRIDGE pattern — abstraksiya tomoni (+ Template Method).
///
/// Nima uchun shu yerda: [Notification] "NIMA yuborilyapti va KIMGA"ni
/// boshqaradi, "QANDAY yetkaziladi"ni esa ichidagi [channel]ga topshiradi.
/// Bu ikki ierarxiya o'rtasidagi "ko'prik" — `final Channel channel` maydoni.
///
/// Qanday muammoni hal qiladi: istalgan tur istalgan kanal bilan ishlaydi.
/// Merosda `AlertSms`, `AlertTelegram`, `PromoSms`, ... kabi 3×4 = 12 klass
/// kerak bo'lardi; Bridge bilan 3 tur + 4 kanal = 7 klass.
///
/// [send] — Template Method: algoritm qadamlari qat'iy
/// (getUsers → shouldDeliver → deliver → tarixga yozish), turlar esa faqat
/// kerakli qadamlarni (hook'larni) qayta belgilaydi.
library;

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/core/history.dart';
import 'package:notifyhub/decorators/message_decorators.dart';
import 'package:notifyhub/recipients/recipients.dart';

/// Yuborish natijasi.
class DeliveryReport {
  const DeliveryReport({
    required this.delivered,
    required this.attempted,
    required this.skipped,
  });

  /// Muvaffaqiyatli yetkazilganlar.
  final int delivered;

  /// Yuborishga urinilganlar (o'tkazib yuborilganlarsiz).
  final int attempted;

  /// Tur qoidasiga ko'ra o'tkazib yuborilganlar.
  final int skipped;

  int get failed => attempted - delivered;

  bool get allDelivered => failed == 0;
}

/// Bitta foydalanuvchiga yetkazish natijasi.
typedef DeliveryAttempt = ({bool ok, int attempts});

abstract class Notification {
  Notification({
    required this.channel,
    required this.recipient,
    required this.message,
  });

  /// Bridge: realizatsiyaga havola.
  final Channel channel;
  final Recipient recipient;
  final MessageComponent message;

  /// Tur nomi: 'alert', 'reminder', 'promo'.
  String get kind;

  /// Template method — qadamlar ketma-ketligi o'zgarmaydi.
  DeliveryReport send() {
    final text = message.render();
    var delivered = 0;
    var attempted = 0;
    var skipped = 0;

    for (final user in getUsers()) {
      if (!shouldDeliver(user)) {
        skipped++;
        onSkipped(user);
        continue;
      }
      attempted++;
      final result = deliver(user, text);
      if (result.ok) delivered++;
      _record(user, text, result);
    }
    return DeliveryReport(
      delivered: delivered,
      attempted: attempted,
      skipped: skipped,
    );
  }

  /// 1-qadam: kimlarga yuborilishini aniqlash (Composite orqali).
  List<User> getUsers() => recipient.getUsers();

  /// 2-qadam (hook): ushbu foydalanuvchiga yuborish kerakmi?
  bool shouldDeliver(User user) => true;

  /// O'tkazib yuborilganda chaqiriladigan hook.
  void onSkipped(User user) {}

  /// 3-qadam (hook): kanal orqali yetkazish.
  DeliveryAttempt deliver(User user, String text) =>
      (ok: channel.send(user, text, kind: kind), attempts: 1);

  /// 4-qadam: Singleton tarixga yozish.
  void _record(User user, String text, DeliveryAttempt result) {
    NotificationHistory().record(HistoryEntry(
      time: DateTime.now(),
      kind: kind,
      channel: channel.name,
      recipient: user.name,
      text: text,
      success: result.ok,
      attempts: result.attempts,
    ));
  }
}
