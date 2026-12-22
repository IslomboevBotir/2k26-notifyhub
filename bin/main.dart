/// NotifyHub — konsol menyusi.
///
/// Bu fayl faqat [NotifyHub] (Facade) bilan ishlaydi: ichki klasslar
/// (Builder, kanallar, fabrikalar, decorator'lar) bu yerda import ham
/// qilinmaydi. Ishga tushirish: `dart run bin/main.dart`.
library;

import 'dart:convert';
import 'dart:io';

import 'package:notifyhub/core/hub.dart';

/// stdin yopilganda (EOF) menyudan chiroyli chiqish uchun signal.
class _InputClosed implements Exception {}

void main() {
  final hub = NotifyHub();
  try {
    _runMenu(hub);
  } on _InputClosed {
    _say('\nKiritish tugadi. Xayr! 👋');
  }
}

void _runMenu(NotifyHub hub) {
  while (true) {
    _printMenu();
    final choice = _readLine('Tanlang: ').trim();
    switch (choice) {
      case '1':
        _sendNotification(hub);
      case '2':
        _section('Tarix', hub.showHistory());
      case '3':
        _section('Statistika', hub.showStats());
      case '4':
        _sendTemplate(hub);
      case '5':
        _browseRecipients(hub);
      case '0':
        _say('Xayr! 👋');
        return;
      default:
        _say("❗ Noto'g'ri tanlov. 0–5 oralig'idagi raqamni kiriting.");
    }
  }
}

void _printMenu() {
  _say('''

========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
5. Qabul qiluvchilar
0. Chiqish''');
}

// ---------------------------------------------------------------------------
// 1. Bildirishnoma yuborish
// ---------------------------------------------------------------------------

void _sendNotification(NotifyHub hub) {
  final type = _askChoice('Tur', hub.types);
  final locale = _askChoice('Til', hub.locales);
  final channel = _askChoice('Kanal', hub.channels);
  final recipient = _askRecipient(hub);
  final text = _askNonEmpty('Matn: ');
  final extras = _askExtras(hub);

  _say('');
  _say(hub.send(
    type: type,
    locale: locale,
    channel: channel,
    recipient: recipient,
    text: text,
    extras: extras,
  ));
}

// ---------------------------------------------------------------------------
// 4. Tarqatma shablonlari
// ---------------------------------------------------------------------------

void _sendTemplate(NotifyHub hub) {
  _section('Tarqatma shablonlari', hub.describeTemplates());
  final names = hub.templateNames;
  final index = _askIndex('Shablon raqami (0 — orqaga): ', names.length);
  if (index == null) return;

  final text = _readLine("Yangi matn (bo'sh — o'zgarmaydi): ").trim();
  final recipient = _askOptionalRecipient(hub);

  _say('');
  _say(hub.sendTemplate(names[index], text: text, recipient: recipient));
}

// ---------------------------------------------------------------------------
// 5. Qabul qiluvchilar
// ---------------------------------------------------------------------------

void _browseRecipients(NotifyHub hub) {
  _section('Qabul qiluvchilar', hub.showRecipients());
  while (true) {
    final query = _readLine("Qidirish (ism yoki guruh, bo'sh — orqaga): ").trim();
    if (query.isEmpty) return;
    _say(hub.findRecipient(query) ?? "❗ '$query' topilmadi.");
  }
}

// ---------------------------------------------------------------------------
// Kiritish yordamchilari — noto'g'ri qiymatda qayta so'raydi
// ---------------------------------------------------------------------------

String _askChoice(String label, List<String> options) {
  final prompt = '$label (${options.join(' / ')}): ';
  while (true) {
    final value = _readLine(prompt).trim().toLowerCase();
    if (options.contains(value)) return value;
    _say("❗ Noto'g'ri qiymat. Variantlar: ${options.join(', ')}");
  }
}

String _askRecipient(NotifyHub hub) {
  while (true) {
    final value = _askNonEmpty('Qabul qiluvchi (ism yoki guruh): ');
    if (hub.hasRecipient(value)) return value;
    _say("❗ '$value' topilmadi. Ro'yxat uchun menyuda 5-bandni ko'ring.");
  }
}

String? _askOptionalRecipient(NotifyHub hub) {
  while (true) {
    final value =
        _readLine("Yangi qabul qiluvchi (bo'sh — o'zgarmaydi): ").trim();
    if (value.isEmpty) return null;
    if (hub.hasRecipient(value)) return value;
    _say("❗ '$value' topilmadi.");
  }
}

String _askNonEmpty(String prompt) {
  while (true) {
    final value = _readLine(prompt).trim();
    if (value.isNotEmpty) return value;
    _say("❗ Bo'sh bo'lmasligi kerak.");
  }
}

List<String> _askExtras(NotifyHub hub) {
  final prompt = "Qo'shimchalar (${hub.extras.join(', ')}; "
      "vergul yoki bo'sh joy bilan, bo'sh ham mumkin): ";
  while (true) {
    final parts = _readLine(prompt)
        .toLowerCase()
        .split(RegExp(r'[,\s]+'))
        .where((p) => p.isNotEmpty)
        .toList();
    final unknown = parts.where((p) => !hub.extras.contains(p)).toList();
    if (unknown.isEmpty) return parts;
    _say("❗ Noma'lum qo'shimcha: ${unknown.join(', ')}");
  }
}

/// 1..[count] oralig'idagi raqamni so'raydi; 0 — `null` (orqaga).
int? _askIndex(String prompt, int count) {
  while (true) {
    final value = int.tryParse(_readLine(prompt).trim());
    if (value == 0) return null;
    if (value != null && value >= 1 && value <= count) return value - 1;
    _say("❗ 0 dan $count gacha raqam kiriting.");
  }
}

// ---------------------------------------------------------------------------
// Past darajadagi kiritish/chiqarish
// ---------------------------------------------------------------------------

String _readLine(String prompt) {
  stdout.write(prompt);
  final line = stdin.readLineSync(encoding: utf8);
  if (line == null) throw _InputClosed();
  return line;
}

void _section(String title, String body) {
  _say('\n--- $title ---');
  _say(body);
}

void _say(String text) => stdout.writeln(text);
