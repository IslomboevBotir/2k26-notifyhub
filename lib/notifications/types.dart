/// BRIDGE — aniqlashtirilgan abstraksiyalar (Refined Abstraction).
///
/// Turlar nafaqat nomi, balki XULQI bilan ham farq qiladi:
///   * [AlertNotification]    — yetkazilmasa bir marta qayta urinadi;
///   * [ReminderNotification] — oddiy yetkazish;
///   * [PromoNotification]    — `acceptsPromo == false` bo'lganlarni
///                              o'tkazib yuboradi.
/// Hech bir tur konkret kanalni bilmaydi — faqat [Channel] interfeysini.
library;

import 'dart:io';

import 'package:notifyhub/notifications/notification.dart';
import 'package:notifyhub/recipients/recipients.dart';

class AlertNotification extends Notification {
  AlertNotification({
    required super.channel,
    required super.recipient,
    required super.message,
  });

  @override
  String get kind => 'alert';

  @override
  DeliveryAttempt deliver(User user, String text) {
    final first = super.deliver(user, text);
    if (first.ok) return first;
    stdout.writeln('   ↻ [ALERT] ${user.name}: qayta urinish...');
    final second = super.deliver(user, text);
    return (ok: second.ok, attempts: 2);
  }
}

class ReminderNotification extends Notification {
  ReminderNotification({
    required super.channel,
    required super.recipient,
    required super.message,
  });

  @override
  String get kind => 'reminder';
}

class PromoNotification extends Notification {
  PromoNotification({
    required super.channel,
    required super.recipient,
    required super.message,
  });

  @override
  String get kind => 'promo';

  @override
  bool shouldDeliver(User user) => user.acceptsPromo;

  @override
  void onSkipped(User user) => stdout.writeln(
      "[PROMO ⤼ ${user.name}] reklamadan voz kechgan — o'tkazib yuborildi");
}
