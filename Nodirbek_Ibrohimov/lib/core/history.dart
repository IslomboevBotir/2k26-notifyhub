import '../notifications/notification_kind.dart';

class HistoryEntry {
  HistoryEntry({
    required this.kind,
    required this.channel,
    required this.recipient,
    required this.text,
    required this.success,
    DateTime? time,
  }) : time = time ?? DateTime.now();

  final DateTime time;
  final NotificationKind kind;
  final String channel;
  final String recipient;
  final String text;
  final bool success;
}

class HistoryStats {
  const HistoryStats({
    required this.total,
    required this.failed,
    required this.byChannel,
    required this.byKind,
  });

  final int total; // muvaffaqiyatsizlari ham kiradi
  final int failed;
  final Map<String, int> byChannel;
  final Map<NotificationKind, int> byKind;
}

/// Singleton: butun dastur uchun yagona tarix.
class NotificationHistory {
  NotificationHistory._internal();

  static final NotificationHistory _instance = NotificationHistory._internal();

  factory NotificationHistory() => _instance;

  final List<HistoryEntry> _entries = [];

  List<HistoryEntry> get entries => List.unmodifiable(_entries);

  void record(HistoryEntry entry) => _entries.add(entry);

  HistoryStats stats() {
    final byChannel = <String, int>{};
    final byKind = {for (final kind in NotificationKind.values) kind: 0};
    var failed = 0;

    for (final entry in _entries) {
      byChannel.update(entry.channel, (n) => n + 1, ifAbsent: () => 1);
      byKind.update(entry.kind, (n) => n + 1);
      if (!entry.success) failed++;
    }

    return HistoryStats(
      total: _entries.length,
      failed: failed,
      byChannel: byChannel,
      byKind: byKind,
    );
  }
}
