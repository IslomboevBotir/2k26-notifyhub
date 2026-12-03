import 'dart:convert';
import 'dart:typed_data';

import '../notifications/notification_kind.dart';
import '../recipients/recipient.dart';
import 'channel.dart';

/// Tashqi kutubxona — o'zgartirib bo'lmaydi. 200 yoki 400 qaytaradi.
class LegacySmsGateway {
  static final _phonePattern = RegExp(r'^\+998\d{9}$');

  int sendSms(String phone, Uint8List payload, int priorityCode) {
    if (!_phonePattern.hasMatch(phone)) return 400;

    print('[SMS, kimga: $phone] ${utf8.decode(payload)}');
    return 200;
  }
}

/// Adapter: LegacySmsGateway ni Channel interfeysiga moslaydi.
class SmsChannelAdapter implements Channel {
  SmsChannelAdapter([LegacySmsGateway? gateway])
      : _gateway = gateway ?? LegacySmsGateway();

  final LegacySmsGateway _gateway;

  @override
  String get name => 'sms';

  @override
  bool send(User recipient, String text, {required NotificationKind kind}) {
    final phone = recipient.phone;
    if (phone == null) return false;

    final payload = Uint8List.fromList(utf8.encode(text));
    final status = _gateway.sendSms(phone, payload, _priorityOf(kind));
    return status == 200;
  }

  int _priorityOf(NotificationKind kind) => switch (kind) {
        NotificationKind.alert => 1,
        NotificationKind.reminder => 2,
        NotificationKind.promo => 3,
      };
}
