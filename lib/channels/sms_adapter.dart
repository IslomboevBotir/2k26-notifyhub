/// ADAPTER pattern (object adapter) — eski SMS shlyuzini [Channel]ga moslash.
///
/// Nima uchun shu yerda: [LegacySmsGateway] — tashqi kutubxona, uning
/// interfeysi bizning [Channel] interfeysimizga mos kelmaydi:
///   * matn o'rniga baytlar (`List<int>`) kutadi;
///   * tur nomi o'rniga raqamli ustuvorlik kodi kutadi;
///   * `bool` o'rniga HTTP-ga o'xshash status kodi (200/400) qaytaradi.
///
/// Qanday muammoni hal qiladi: [SmsChannelAdapter] shlyuzni ICHIGA OLADI
/// (kompozitsiya, meros emas) va chaqiruvlarni tarjima qiladi. Natijada
/// bildirishnoma kodi SMS'ni boshqa kanallar kabi ishlatadi, shlyuz kodi
/// esa bir harf ham o'zgarmaydi.
library;

import 'dart:convert';
import 'dart:io';

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/recipients/recipients.dart';

// ===========================================================================
// O'ZGARTIRISH MUMKIN EMAS!
// Bu klass tashqi (uchinchi tomon) kutubxonadan olingan deb hisoblanadi.
// Uning manba kodi bizning nazoratimizda emas: yangilanishda o'zgarishlar
// yo'qoladi, boshqa tizimlar ham shu interfeysga tayanadi.
// ===========================================================================
class LegacySmsGateway {
  static final RegExp _phonePattern = RegExp(r'^\+998\d{9}$');

  /// [priorityCode]: 1 — yuqori, 2 — oddiy, 3 — past.
  /// Qaytaradi: 200 — yuborildi, 400 — raqam formati noto'g'ri.
  int sendSms(String phone, List<int> payload, int priorityCode) {
    if (!_phonePattern.hasMatch(phone)) {
      stdout.writeln("[SMS ✗ $phone] 400 Bad Request: raqam +998XXXXXXXXX "
          "formatida emas");
      return 400;
    }
    stdout.writeln('[SMS → $phone] ${utf8.decode(payload)}');
    return 200;
  }
}
// ===========================================================================

/// Object adapter: [Channel] interfeysini [LegacySmsGateway] ustiga quradi.
class SmsChannelAdapter implements Channel {
  SmsChannelAdapter([LegacySmsGateway? gateway])
      : _gateway = gateway ?? LegacySmsGateway();

  final LegacySmsGateway _gateway;

  static const Map<String, int> _priorityByKind = {
    'alert': 1,
    'reminder': 2,
    'promo': 3,
  };
  static const int _defaultPriority = 2;
  static const int _statusOk = 200;

  @override
  String get name => 'sms';

  @override
  bool send(User recipient, String text, {String kind = 'info'}) {
    final phone = recipient.phone;
    if (phone == null) {
      stdout.writeln("[SMS ✗ ${recipient.name}] telefon raqami yo'q");
      return false;
    }
    final status = _gateway.sendSms(phone, _toBytes(text), _toPriority(kind));
    return _toResult(status);
  }

  List<int> _toBytes(String text) => utf8.encode(text);

  int _toPriority(String kind) => _priorityByKind[kind] ?? _defaultPriority;

  bool _toResult(int status) => status == _statusOk;
}
