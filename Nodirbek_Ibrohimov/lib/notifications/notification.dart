import '../channels/channel.dart';
import '../core/history.dart';
import '../decorators/message_decorators.dart';
import '../locales/locale_factory.dart';
import '../recipients/recipient.dart';
import 'notification_kind.dart';

class DeliveryReport {
  const DeliveryReport({
    required this.delivered,
    required this.failed,
    required this.skipped,
  });

  final int delivered;
  final int failed;
  final int skipped;

  int get attempted => delivered + failed;
}

// Bridge: tur istalgan kanal orqali yuboriladi
abstract class Notification {
  Notification({
    required this.channel,
    required this.locale,
    required List<User> recipients,
    required this.body,
    List<MessageWrapper> wrappers = const [],
  })  : recipients = List.unmodifiable(recipients),
        wrappers = List.unmodifiable(wrappers);

  final Channel channel;
  final LocaleFactory locale;
  final List<User> recipients;
  final String body;
  final List<MessageWrapper> wrappers;

  NotificationKind get kind;

  MessageTemplate templateFrom(LocaleFactory factory);

  // sabab qaytarsa, foydalanuvchi o'tkazib yuboriladi
  String? skipReason(User user) => null;

  String compose() {
    Message message = PlainMessage(templateFrom(locale).render(body));
    for (final wrap in wrappers) {
      message = wrap(message);
    }
    return message.text;
  }

  DeliveryReport send() {
    // hamma bir xil matn (va vaqt) oladi
    final text = compose();
    final history = NotificationHistory();
    var delivered = 0;
    var failed = 0;
    var skipped = 0;

    for (final user in recipients) {
      final reason = skipReason(user);
      if (reason != null) {
        skipped++;
        print("  O'tkazib yuborildi: ${user.name} ($reason)");
        continue;
      }

      final ok = channel.send(user, text, kind: kind);
      history.record(
        HistoryEntry(
          kind: kind,
          channel: channel.name,
          recipient: user.name,
          text: text,
          success: ok,
        ),
      );

      if (ok) {
        delivered++;
      } else {
        failed++;
        print(
            "  Xato: ${user.name} - ${channel.name} orqali yetkazib bo'lmadi");
      }
    }

    return DeliveryReport(
      delivered: delivered,
      failed: failed,
      skipped: skipped,
    );
  }
}
