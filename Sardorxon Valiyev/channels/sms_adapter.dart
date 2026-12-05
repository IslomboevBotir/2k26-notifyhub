import 'dart:convert';

import '../notifications/notification_type.dart';
import '../recipients/recipients.dart';
import 'base.dart';
import 'legacy_sms_gateway.dart';

// ============================================================================
// ADAPTER — «eski» SMS-shlyuzni `Channel` interfeysiga ulash.
//
// Nima uchun: `LegacySmsGateway.sendSms(phone, bytes, priorityCode) -> int`
// tashqi kutubxona, uni o'zgartirib bo'lmaydi. Bizning tizim esa faqat
// `Channel.send(recipient, text)` ni tushunadi. Adapter ikki interfeys
// orasida tarjimon bo'ladi:
//   • User → telefon raqami;
//   • String → UTF-8 baytlar (`Uint8List`);
//   • NotificationType → priority_code (alert → 1, reminder → 2, promo → 3);
//   • 200 / 400 javob kodi → true / false.
// Shu sababli SMS kanali Bridge'da boshqa kanallar bilan bir xil ishlatiladi.
// ============================================================================

class SmsChannelAdapter implements Channel {
  SmsChannelAdapter(this._gateway);

  final LegacySmsGateway _gateway;

  @override
  String get name => 'sms';

  static int priorityCodeFor(NotificationType type) => switch (type) {
        NotificationType.alert => 1,
        NotificationType.reminder => 2,
        NotificationType.promo => 3,
      };

  @override
  bool send(User recipient, String text, {required NotificationType type}) {
    final phone = recipient.phone;
    if (phone == null) return false; // Telefon raqami yo'q.

    final statusCode = _gateway.sendSms(
      phone,
      utf8.encode(text),
      priorityCodeFor(type),
    );
    return statusCode == 200;
  }
}
