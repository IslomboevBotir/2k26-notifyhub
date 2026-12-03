import 'dart:convert';
import 'dart:io';

import '../channels/channel.dart';
import '../channels/console_channel.dart';
import '../channels/file_channel.dart';
import '../channels/sms_adapter.dart';
import '../channels/telegram_channel.dart';
import '../core/history.dart';
import '../decorators/message_decorators.dart';
import '../locales/locale_factory.dart';
import '../notifications/notification_kind.dart';
import '../notifications/notification_types.dart';
import '../recipients/contacts.dart';
import '../utils/date_format.dart';

/// Konsol menyusi: 0 ni tanlaguncha ishlaydi.
void runMenu() {
  stdout.encoding = utf8; // kirill harflari togri chiqishi uchun
  final contacts = buildDemoContacts(); // namuna foydalanuvchilar va guruhlar

  while (true) {
    print('\n1. Bildirishnoma yuborish\n2. Tarix\n3. Statistika\n'
        '4. Qabul qiluvchilar\n0. Chiqish');

    try {
      switch (_ask('>')) {
        case '1':
          _sendNotification(contacts);
        case '2':
          _showHistory();
        case '3':
          _showStats();
        case '4':
          print(contacts.describe());
        case '0':
          return;
        default:
          print("Bunday band yo'q");
      }
    } on ArgumentError catch (e) {
      // Notogri qiymat kiritilsa, dastur toxtamaydi, menyuga qaytadi
      print('Xato: ${e.message}');
    }
  }
}

// Foydalanuvchidan malumot sorab, bildirishnoma yuboradi
void _sendNotification(ContactBook contacts) {
  final kind = NotificationKind.parse(_ask('Tur (alert / reminder / promo):'));
  // Abstract Factory: tanlangan til uchun shablonlar va imzo
  final locale = LocaleFactory.of(_ask('Til (uz / ru / en):'));
  final channel =
      _createChannel(_ask('Kanal (console / file / telegram / sms):'));
  final users = contacts.find(_ask('Kimga (ism yoki guruh):'));
  final text = _ask('Matn:');
  if (text.isEmpty) throw ArgumentError("Matn bo'sh bo'lmasligi kerak");
  final extras = _parseExtras(
      _ask("Qo'shimchalar (timestamp, signature, encrypt, urgent):"), locale);

  // Bridge: turni (alert/reminder/promo) istalgan kanal bilan birlashtiramiz
  final create = switch (kind) {
    NotificationKind.alert => AlertNotification.new,
    NotificationKind.reminder => ReminderNotification.new,
    NotificationKind.promo => PromoNotification.new,
  };
  final report = create(
    channel: channel,
    locale: locale,
    recipients: users,
    body: text,
    wrappers: extras,
  ).send();

  print('Yuborildi: ${report.attempted} tadan ${report.delivered} tasi');
}

Channel _createChannel(String name) => switch (name.toLowerCase()) {
      'console' => ConsoleChannel(),
      'file' => FileChannel(),
      'telegram' => TelegramChannel(),
      'sms' => SmsChannelAdapter(), // Adapter: eski SMS kutubxonasi uchun
      _ => throw ArgumentError("Bunday kanal yo'q: $name"),
    };

// Decorator: kiritilgan qoshimchalardan dekoratorlar royxatini tuzadi
List<MessageWrapper> _parseExtras(String input, LocaleFactory locale) {
  final names = input.toLowerCase().split(RegExp(r'[,\s]+'))
    ..removeWhere((name) => name.isEmpty);

  // encrypt doim oxirida: undan keyin urgent ishlasa, shifrlangan matn buziladi
  if (names.remove('encrypt')) names.add('encrypt');

  return [
    for (final name in names)
      switch (name) {
        'timestamp' => TimestampDecorator.new,
        'signature' => (m) => SignatureDecorator(m, locale.signature),
        'urgent' => UrgentDecorator.new,
        'encrypt' => EncryptDecorator.new,
        _ => throw ArgumentError("Bunday qo'shimcha yo'q: $name"),
      },
  ];
}

void _showHistory() {
  final entries = NotificationHistory().entries; // Singleton: yagona tarix
  if (entries.isEmpty) print("Tarix bo'sh");
  for (final e in entries) {
    print('${formatDateTime(e.time)} | ${e.success ? 'OK' : 'XATO'} | '
        '${e.channel} | ${e.kind.name} | ${e.recipient}\n    ${e.text}');
  }
}

void _showStats() {
  final stats = NotificationHistory().stats();
  print('Jami yuborilgan: ${stats.total}, xatolar: ${stats.failed}');
  for (final name in ['console', 'file', 'telegram', 'sms']) {
    print('  $name: ${stats.byChannel[name] ?? 0}');
  }
  for (final kind in NotificationKind.values) {
    print('  ${kind.name}: ${stats.byKind[kind]}');
  }
}

String _ask(String question) {
  stdout.write('$question ');
  final line =
      stdin.readLineSync(encoding: const Utf8Codec(allowMalformed: true));
  if (line == null) exit(0); // kiritish yopilsa (Ctrl+Z), dasturdan chiqamiz
  return line.trim();
}
