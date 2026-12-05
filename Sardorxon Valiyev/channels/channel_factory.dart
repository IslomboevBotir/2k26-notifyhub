import 'dart:io';

import 'base.dart';
import 'console.dart';
import 'file.dart';
import 'legacy_sms_gateway.dart';
import 'sms_adapter.dart';
import 'telegram.dart';

// ============================================================================
// FACTORY METHOD (bonus) — kanalni nomi bo'yicha yaratish.
//
// Nima uchun: menyu va Builder kanalni satr ko'rinishida oladi ("sms").
// Qaysi konkret klass yaratilishi va unga nima kerakligi (FileChannel uchun
// fayl, SMS uchun shlyuz + adapter) faqat shu yerda biladi. Qolgan kod faqat
// `Channel` interfeysi bilan ishlaydi. Yangi kanal qo'shilsa, faqat shu
// metodga bitta qator qo'shiladi.
// ============================================================================

abstract final class ChannelFactory {
  /// Qo'llab-quvvatlanadigan kanallar, menyudagi tartibda.
  static const names = ['console', 'file', 'telegram', 'sms'];

  static Channel create(String name, {File? logFile}) =>
      switch (name.trim().toLowerCase()) {
        'console' => ConsoleChannel(),
        'file' => FileChannel(logFile ?? File('notifications.log')),
        'telegram' => TelegramChannel(),
        'sms' => SmsChannelAdapter(LegacySmsGateway()),
        _ => throw ArgumentError.value(name, 'kanal', "Noma'lum kanal"),
      };
}
