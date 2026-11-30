import '../notifications/kind.dart';
import 'util.dart';

class HistoryEntry {
  final DateTime time;
  final NotificationKind kind;
  final String channel;
  final String recipient;
  final String text;
  final bool success;

  HistoryEntry(this.time, this.kind, this.channel, this.recipient, this.text,
      this.success);
}

class NotificationHistory {
  static final NotificationHistory _instance = NotificationHistory._internal();
  factory NotificationHistory() => _instance;
  NotificationHistory._internal();

  final List<HistoryEntry> _entries = [];

  void record(NotificationKind kind, String channel, String recipient,
      String text, bool success) {
    _entries.add(
        HistoryEntry(DateTime.now(), kind, channel, recipient, text, success));
  }

  void show() {
    if (_entries.isEmpty) {
      print("Tarix bo'sh.");
      return;
    }
    for (var i = 0; i < _entries.length; i++) {
      final e = _entries[i];
      final mark = e.success ? '✅' : '❌';
      print('#${i + 1} [${formatDateTime(e.time)}] ${e.kind.name} | '
          '${e.channel} | ${e.recipient} | $mark ${e.text}');
    }
  }

  void showStats() {
    final byChannel = <String, int>{};
    final byKind = <String, int>{};
    final failedByChannel = <String, int>{};
    var failed = 0;
    for (final e in _entries) {
      byChannel[e.channel] = (byChannel[e.channel] ?? 0) + 1;
      byKind[e.kind.name] = (byKind[e.kind.name] ?? 0) + 1;
      if (!e.success) {
        failed++;
        failedByChannel[e.channel] = (failedByChannel[e.channel] ?? 0) + 1;
      }
    }
    String line(Map<String, int> m) =>
        m.entries.map((e) => '${e.key}: ${e.value}').join(' | ');

    print('Jami yuborilgan: ${_entries.length}');
    if (_entries.isEmpty) return;
    print('  ${line(byChannel)}');
    print('  ${line(byKind)}');
    final detail = failed == 0 ? '' : ' (${line(failedByChannel)})';
    print('  Xatolar: $failed$detail');
  }
}
