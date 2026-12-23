/// FACTORY METHOD pattern — kanallarni nomi bo'yicha yaratish.
///
/// Nima uchun shu yerda: foydalanuvchi kanalni satr sifatida tanlaydi
/// ('telegram', 'sms', ...). Qaysi konkret klassni yaratishni bitta joy —
/// [ChannelFactory.create] hal qiladi; Builder va Facade konkret kanal
/// klasslarini umuman bilmaydi.
///
/// Qanday muammoni hal qiladi: `if/switch` zanjirlari kod bo'ylab
/// tarqalmaydi. Yangi kanal [ChannelFactory.register] bilan qo'shiladi —
/// mavjud kod o'zgarmaydi (Open/Closed tamoyili).
library;

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/channels/console_channel.dart';
import 'package:notifyhub/channels/file_channel.dart';
import 'package:notifyhub/channels/sms_adapter.dart';
import 'package:notifyhub/channels/telegram_channel.dart';

/// Kanal yaratuvchi funksiya turi.
typedef ChannelCreator = Channel Function();

class UnknownChannelException implements Exception {
  UnknownChannelException(this.channelName);

  final String channelName;

  @override
  String toString() => "Noma'lum kanal: '$channelName'. "
      'Mavjudlari: ${ChannelFactory.available.join(', ')}';
}

abstract final class ChannelFactory {
  static final Map<String, ChannelCreator> _creators = {
    'console': ConsoleChannel.new,
    'file': FileChannel.new,
    'telegram': TelegramChannel.new,
    'sms': SmsChannelAdapter.new,
  };

  /// Factory method: nom bo'yicha yangi kanal obyektini qaytaradi.
  static Channel create(String name) {
    final creator = _creators[name.trim().toLowerCase()];
    if (creator == null) throw UnknownChannelException(name);
    return creator();
  }

  /// Yangi kanal turini ro'yxatdan o'tkazadi.
  static void register(String name, ChannelCreator creator) =>
      _creators[name.trim().toLowerCase()] = creator;

  static List<String> get available => List.unmodifiable(_creators.keys);
}
