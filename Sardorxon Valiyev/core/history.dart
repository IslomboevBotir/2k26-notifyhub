import '../notifications/notification_type.dart';
import 'time_format.dart';

/// Bitta yuborish urinishi haqida yozuv.
class HistoryEntry {
  const HistoryEntry({
    required this.time,
    required this.type,
    required this.locale,
    required this.channel,
    required this.recipient,
    required this.text,
    required this.success,
  });

  final DateTime time;
  final NotificationType type;
  final String locale;
  final String channel;
  final String recipient;
  final String text;
  final bool success;
}

/// Statistika natijasi.
class NotificationStats {
  const NotificationStats({
    required this.total,
    required this.failed,
    required this.byChannel,
    required this.byType,
  });

  final int total;
  final int failed;
  final Map<String, int> byChannel;
  final Map<NotificationType, int> byType;

  int get succeeded => total - failed;
}

// ============================================================================
// SINGLETON — tarix va statistika.
//
// Nima uchun: yuborishlar menyudan, shablonlardan va Facade ichidan
// bo'lishi mumkin. Ularning hammasi BITTA umumiy tarixga yozilishi kerak,
// aks holda statistika bo'linib qoladi. Konstruktor yopiq (`_internal`).
// `NotificationHistory()` har doim bitta `instance` ni qaytaradi.
//
// Kamchiligi (himoya uchun): bu yashirin global holat, testlarda
// holatni tozalash kerak bo'ladi (`clear()`). Klasslar unga qattiq
// bog'lanib qolmasligi uchun `NotifyHub` uni konstruktor orqali ham oladi.
// ============================================================================

class NotificationHistory {
  NotificationHistory._internal();

  static final NotificationHistory instance = NotificationHistory._internal();

  factory NotificationHistory() => instance;

  final List<HistoryEntry> _entries = [];

  List<HistoryEntry> get entries => List.unmodifiable(_entries);

  void record(HistoryEntry entry) => _entries.add(entry);

  /// Testlar uchun: tarixni tozalaydi.
  void clear() => _entries.clear();

  /// Kanal va tur bo'yicha statistikani hisoblaydi.
  /// [channels] berilsa, bitta ham xabar yuborilmagan kanallar 0 bilan chiqadi.
  NotificationStats stats({Iterable<String> channels = const []}) {
    final byChannel = {for (final name in channels) name: 0};
    final byType = {for (final type in NotificationType.values) type: 0};
    var failed = 0;

    for (final entry in _entries) {
      byChannel.update(entry.channel, (n) => n + 1, ifAbsent: () => 1);
      byType.update(entry.type, (n) => n + 1);
      if (!entry.success) failed++;
    }

    return NotificationStats(
      total: _entries.length,
      failed: failed,
      byChannel: byChannel,
      byType: byType,
    );
  }

  String formatHistory() {
    if (_entries.isEmpty) return "Tarix bo'sh.";
    final out = StringBuffer('Tarix (${_entries.length} ta yozuv):\n');
    for (final (index, e) in _entries.indexed) {
      out.writeln('${index + 1}. [${formatDateTime(e.time)}] '
          '${e.success ? '✅' : '❌'} '
          '${e.channel}/${e.type.name}/${e.locale} → ${e.recipient}: '
          '${e.text}');
    }
    return out.toString().trimRight();
  }

  String formatStats({Iterable<String> channels = const []}) {
    final s = stats(channels: channels);
    String join<K>(Map<K, int> map, String Function(K) label) =>
        map.entries.map((e) => '${label(e.key)}: ${e.value}').join(' | ');

    return [
      'Jami yuborilgan: ${s.total}',
      '  ${join(s.byChannel, (name) => name)}',
      '  ${join(s.byType, (type) => type.name)}',
      '  Muvaffaqiyatli: ${s.succeeded}',
      '  Xatolar: ${s.failed}',
    ].join('\n');
  }
}
