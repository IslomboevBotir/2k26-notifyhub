import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

/// «Eski» SMS-shlyuz, tashqi kutubxona (imitatsiya).
///
/// Topshiriq shartiga ko'ra bu klass O'ZGARTIRILMAYDI. Uning interfeysi
/// `Channel.send(recipient, text)` ga mos emas, shuning uchun u bilan faqat
/// `SmsChannelAdapter` orqali ishlanadi.
class LegacySmsGateway {
  LegacySmsGateway({StringSink? out}) : _out = out ?? stdout;

  final StringSink _out;

  static final _phonePattern = RegExp(r'^\+998\d{9}$');

  /// Muvaffaqiyatli bo'lsa 200, xato bo'lsa 400 qaytaradi.
  int sendSms(String phone, Uint8List payload, int priorityCode) {
    final isValid = _phonePattern.hasMatch(phone) &&
        payload.isNotEmpty &&
        priorityCode >= 1 &&
        priorityCode <= 3;
    if (!isValid) return 400;

    _out.writeln('[SMS → $phone] ${utf8.decode(payload)}');
    return 200;
  }
}
