/// SINGLETON pattern — yagona yuborishlar tarixi.
///
/// Nima uchun shu yerda: har bir bildirishnoma (qaysi tur va kanal
/// bo'lishidan qat'i nazar) natijasini BITTA umumiy jurnalga yozishi kerak.
/// Agar har biri o'z `NotificationHistory()` obyektini yaratsa, tarix
/// bo'laklarga bo'linib ketardi va statistika noto'g'ri chiqardi.
///
/// Qanday muammoni hal qiladi: private konstruktor tashqaridan yangi obyekt
/// yaratishni taqiqlaydi, factory konstruktor esa har doim o'sha bitta
/// [_instance]ni qaytaradi: `identical(NotificationHistory(),
/// NotificationHistory()) == true`.
library;

/// Tarixdagi bitta yozuv.
class HistoryEntry {
  const HistoryEntry({
    required this.time,
    required this.kind,
    required this.channel,
    required this.recipient,
    required this.text,
    required this.success,
    this.attempts = 1,
  });

  final DateTime time;
  final String kind;
  final String channel;
  final String recipient;
  final String text;
  final bool success;
  final int attempts;
}

/// Hisoblangan statistika.
class HistoryStats {
  const HistoryStats({
    required this.total,
    required this.byChannel,
    required this.byKind,
    required this.errors,
  });

  final int total;
  final Map<String, int> byChannel;
  final Map<String, int> byKind;
  final int errors;

  /// [channels] va [kinds] — ko'rsatish tartibi (0 lar ham chiqadi).
  String format({
    required List<String> channels,
    required List<String> kinds,
  }) {
    String row(List<String> keys, Map<String, int> counts) =>
        keys.map((k) => '$k: ${counts[k] ?? 0}').join(' | ');
    return [
      'Jami yuborilgan: $total',
      '  ${row(channels, byChannel)}',
      '  ${row(kinds, byKind)}',
      '  Xatolar: $errors',
    ].join('\n');
  }
}

class NotificationHistory {
  NotificationHistory._internal();

  static final NotificationHistory _instance = NotificationHistory._internal();

  /// Har doim o'sha bitta obyektni qaytaradi.
  factory NotificationHistory() => _instance;

  final List<HistoryEntry> _entries = [];

  List<HistoryEntry> get entries => List.unmodifiable(_entries);

  bool get isEmpty => _entries.isEmpty;

  void record(HistoryEntry entry) => _entries.add(entry);

  /// Testlar uchun: tarixni tozalaydi.
  void clear() => _entries.clear();

  HistoryStats stats() {
    final byChannel = <String, int>{};
    final byKind = <String, int>{};
    var errors = 0;
    for (final e in _entries) {
      byChannel.update(e.channel, (n) => n + 1, ifAbsent: () => 1);
      byKind.update(e.kind, (n) => n + 1, ifAbsent: () => 1);
      if (!e.success) errors++;
    }
    return HistoryStats(
      total: _entries.length,
      byChannel: byChannel,
      byKind: byKind,
      errors: errors,
    );
  }

  String describe() {
    if (_entries.isEmpty) return "Tarix bo'sh.";
    final lines = <String>[];
    for (var i = 0; i < _entries.length; i++) {
      lines.add('${i + 1}. ${_formatEntry(_entries[i])}');
    }
    return lines.join('\n');
  }

  String _formatEntry(HistoryEntry e) {
    final hh = e.time.hour.toString().padLeft(2, '0');
    final mm = e.time.minute.toString().padLeft(2, '0');
    final status = e.success ? '✅' : '❌';
    final retry = e.attempts > 1 ? ' (${e.attempts} urinish)' : '';
    return '[$hh:$mm] $status ${e.kind}/${e.channel} → ${e.recipient}$retry: '
        '${_shorten(e.text)}';
  }

  String _shorten(String text, [int max = 60]) =>
      text.length <= max ? text : '${text.substring(0, max)}…';
}
