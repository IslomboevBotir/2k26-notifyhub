import 'dart:convert';
import '../notifications/kind.dart';
import '../recipients/recipients.dart';
import 'channel.dart';

class LegacySmsGateway {
  int sendSms(String phone, List<int> payload, int priorityCode) {
    final validPhone = RegExp(r'^\+998\d{9}$').hasMatch(phone);
    if (!validPhone || payload.isEmpty) return 400;
    print('[SMS → $phone] ${utf8.decode(payload)}');
    return 200;
  }
}

class SmsChannelAdapter implements Channel {
  final LegacySmsGateway _gateway;
  SmsChannelAdapter(this._gateway);

  @override
  String get name => 'sms';

  @override
  String addressOf(User user) => user.phone;

  @override
  bool send(String recipient, String text, NotificationKind kind) {
    final payload = utf8.encode(text);
    final code = _priorityCode(kind);
    final response = _gateway.sendSms(recipient, payload, code);
    return response == 200;
  }

  int _priorityCode(NotificationKind kind) {
    switch (kind) {
      case NotificationKind.alert:
        return 1;
      case NotificationKind.reminder:
        return 2;
      case NotificationKind.promo:
        return 3;
    }
  }
}
