import 'dart:io';

import '../channels/base.dart';
import '../channels/channel_factory.dart';
import '../decorators/message_decorators.dart';
import '../locales/factories.dart';
import '../recipients/directory.dart';
import '../recipients/recipients.dart';
import 'builder.dart';
import 'history.dart';
import 'templates.dart';

/// Bitta tarqatma natijasi.
class SendReport {
  const SendReport({
    required this.total,
    required this.delivered,
    required this.failedRecipients,
  });

  final int total;
  final int delivered;
  final List<String> failedRecipients;

  bool get allDelivered => total > 0 && delivered == total;
}

// ============================================================================
// FACADE (bonus) — butun tizimga bitta oddiy kirish nuqtasi.
//
// Nima uchun: bitta xabar yuborish uchun ko'p qism ishga tushadi:
// ChannelFactory → Builder → Abstract Factory → Bridge → Decorator →
// Adapter → Composite → Singleton. `main.dart` (konsol menyusi) bularning
// hech birini bilmaydi. U faqat `send()`, `sendTemplate()`, `showHistory()`,
// `showStats()` kabi oddiy metodlarni chaqiradi.
// ============================================================================

class NotifyHub {
  NotifyHub({
    File? logFile,
    Group? directory,
    TemplateRegistry? templates,
    NotificationHistory? history,
    Map<String, Channel>? channels,
    StringSink? out,
  })  : directory = directory ?? buildDirectory(),
        _templates = templates ?? TemplateRegistry(),
        _history = history ?? NotificationHistory(),
        _out = out ?? stdout,
        _channels = channels ??
            {
              for (final name in ChannelFactory.names)
                name: ChannelFactory.create(name, logFile: logFile),
            };

  final Group directory;
  final TemplateRegistry _templates;
  final NotificationHistory _history;
  final Map<String, Channel> _channels;
  final StringSink _out;

  List<String> get channelNames => _channels.keys.toList();
  List<String> get localeCodes => localeFactories.keys.toList();
  List<BroadcastTemplate> get templates => _templates.all;

  /// Qabul qiluvchini katalogdan topadi. Topilmasa, kiritilgan qiymatdan
  /// alohida foydalanuvchi yaratadi: `+998...` → telefon, `@...` → Telegram.
  Recipient resolveRecipient(String input) {
    final query = input.trim();
    final found = directory.find(query);
    if (found != null) return found;
    if (query.startsWith('+')) return User(query, phone: query);
    if (query.startsWith('@')) return User(query, telegram: query);
    return User(query);
  }

  /// Oddiy yuborish: barcha qismlarni Builder orqali yig'adi.
  SendReport send({
    required String type,
    required String locale,
    required String channel,
    required String recipient,
    required String text,
    List<Extra> extras = const [],
  }) {
    final dispatch = NotificationBuilder(channelLookup: _channelByName)
        .type(type)
        .locale(locale)
        .channel(channel)
        .to(resolveRecipient(recipient))
        .text(text)
        .withExtras(extras)
        .build();
    return deliver(dispatch);
  }

  /// Saqlangan shablonning nusxasini (Prototype) yuboradi.
  SendReport sendTemplate(String title, {String? text, String? recipient}) {
    final copy = _templates.get(title).clone(text: text, recipient: recipient);
    return send(
      type: copy.type.name,
      locale: copy.locale,
      channel: copy.channel,
      recipient: copy.recipient,
      text: copy.text,
      extras: copy.extras,
    );
  }

  /// Tayyor tarqatmani har bir foydalanuvchiga yetkazadi va tarixga yozadi.
  SendReport deliver(Dispatch dispatch) {
    final notification = dispatch.notification;
    final time = DateTime.now();
    final message = notification.compose(
      dispatch.text,
      dispatch.extras,
      time: time,
    );

    final users = dispatch.recipient.users; // Composite: rekursiv ro'yxat.
    final failed = <String>[];
    for (final user in users) {
      final ok = notification.sendTo(user, message);
      if (!ok) failed.add(user.name);
      _history.record(HistoryEntry(
        time: time,
        type: notification.type,
        locale: notification.locale.code,
        channel: notification.channel.name,
        recipient: user.name,
        text: message.content,
        success: ok,
      ));
    }

    return SendReport(
      total: users.length,
      delivered: users.length - failed.length,
      failedRecipients: failed,
    );
  }

  void showHistory() => _out.writeln(_history.formatHistory());

  void showStats() =>
      _out.writeln(_history.formatStats(channels: channelNames));

  void showRecipients() => directory.describe(_out);

  Channel _channelByName(String name) {
    final channel = _channels[name.trim().toLowerCase()];
    if (channel == null) {
      throw ArgumentError.value(name, 'kanal', "Noma'lum kanal");
    }
    return channel;
  }
}
