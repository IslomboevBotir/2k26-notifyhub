import 'dart:convert';
import 'dart:io';

import 'core/hub.dart';
import 'decorators/message_decorators.dart';
import 'notifications/notification_type.dart';

/// Konsol menyusi. U faqat `NotifyHub` (Facade) bilan ishlaydi va ichki
/// patternlar haqida hech narsa bilmaydi.
void main() {
  stdout.encoding = utf8;
  final hub = NotifyHub(
    logFile: File.fromUri(Platform.script.resolve('notifications.log')),
  );
  try {
    _Menu(hub).run();
  } on _InputClosed {
    // Kirish oqimi tugadi (Ctrl+D yoki fayldan kiritish) — chiqamiz.
  }
  stdout.writeln('Dastur yakunlandi.');
}

class _InputClosed implements Exception {
  const _InputClosed();
}

class _Menu {
  _Menu(this.hub);

  final NotifyHub hub;

  void run() {
    while (true) {
      stdout.writeln('''

========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
5. Qabul qiluvchilar
0. Chiqish''');
      switch (_ask('> ')) {
        case '1':
          _send();
        case '2':
          hub.showHistory();
        case '3':
          hub.showStats();
        case '4':
          _sendTemplate();
        case '5':
          hub.showRecipients();
        case '0':
          return;
        default:
          stdout.writeln('Menyudan 0 dan 5 gacha raqam tanlang.');
      }
    }
  }

  void _send() {
    final type = _choose(
      'Tur',
      NotificationType.values.map((t) => t.name).toList(),
    );
    final locale = _choose('Til', hub.localeCodes);
    final channel = _choose('Kanal', hub.channelNames);
    final recipient = _required('Qabul qiluvchi (ism yoki guruh): ');
    final text = _required('Matn: ');
    final extras = _askExtras();

    _warnIfUnknown(recipient);
    _run(() => hub.send(
          type: type,
          locale: locale,
          channel: channel,
          recipient: recipient,
          text: text,
          extras: extras,
        ));
  }

  void _sendTemplate() {
    final templates = hub.templates;
    stdout.writeln('Saqlangan tarqatma shablonlari:');
    for (final (i, t) in templates.indexed) {
      stdout.writeln('${i + 1}. ${t.describe()}');
    }

    final choice = int.tryParse(_ask('Shablon raqami (Enter — orqaga): '));
    if (choice == null || choice < 1 || choice > templates.length) return;
    final template = templates[choice - 1];

    // Prototype: nusxada faqat matn yoki qabul qiluvchi o'zgaradi.
    final text = _ask("Yangi matn (Enter — o'zgarmaydi): ");
    final recipient = _ask("Yangi qabul qiluvchi (Enter — o'zgarmaydi): ");
    if (recipient.isNotEmpty) _warnIfUnknown(recipient);

    _run(() => hub.sendTemplate(
          template.title,
          text: text.isEmpty ? null : text,
          recipient: recipient.isEmpty ? null : recipient,
        ));
  }

  void _run(SendReport Function() action) {
    stdout.writeln();
    try {
      final report = action();
      _printReport(report);
    } on ArgumentError catch (e) {
      stdout.writeln('❌ Xato: ${e.message}: ${e.invalidValue}');
    } on StateError catch (e) {
      stdout.writeln('❌ Xato: ${e.message}');
    }
  }

  void _printReport(SendReport report) {
    if (report.total == 0) {
      stdout.writeln('❌ Guruhda birorta ham foydalanuvchi yo\'q.');
      return;
    }
    final icon = report.allDelivered
        ? '✅'
        : report.delivered == 0
            ? '❌'
            : '⚠️';
    stdout.writeln(
        '$icon Yuborildi: ${report.total} tadan ${report.delivered} tasi');
    if (report.failedRecipients.isNotEmpty) {
      stdout.writeln('   Yetkazilmadi: ${report.failedRecipients.join(', ')}');
    }
  }

  void _warnIfUnknown(String recipient) {
    if (hub.directory.find(recipient) == null) {
      stdout.writeln("ℹ️  '$recipient' katalogda yo'q — alohida qabul "
          'qiluvchi sifatida yuboriladi.');
    }
  }

  List<Extra> _askExtras() {
    final options = Extra.values.asNameMap();
    while (true) {
      final input =
          _ask("Qo'shimchalar (${options.keys.join(', ')}) yoki Enter: ");
      if (input.isEmpty) return [];
      final names = input
          .toLowerCase()
          .split(',')
          .map((s) => s.trim())
          .where((s) => s.isNotEmpty)
          .toList();
      final unknown = names.where((n) => !options.containsKey(n)).toList();
      if (unknown.isEmpty) return [for (final n in names) options[n]!];
      stdout.writeln("Noma'lum qo'shimcha: ${unknown.join(', ')}");
    }
  }

  String _choose(String label, List<String> options) {
    while (true) {
      final value = _ask('$label (${options.join(' / ')}): ').toLowerCase();
      if (options.contains(value)) return value;
      stdout.writeln("Ko'rsatilgan variantlardan birini kiriting.");
    }
  }

  String _required(String prompt) {
    while (true) {
      final value = _ask(prompt);
      if (value.isNotEmpty) return value;
      stdout.writeln('Bu maydon bo\'sh bo\'lmasligi kerak.');
    }
  }

  String _ask(String prompt) {
    stdout.write(prompt);
    final line = stdin.readLineSync(encoding: utf8);
    if (line == null) throw const _InputClosed();
    return line.trim();
  }
}
