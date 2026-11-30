import 'dart:io';
import 'package:notifyhub/core/hub.dart';

String ask(String prompt) {
  stdout.write('$prompt: ');
  return (stdin.readLineSync() ?? '').trim();
}

void main() {
  final hub = NotifyHub();
  while (true) {
    print('NotifyHub');
    print('1. Bildirishnoma yuborish');
    print('2. Tarix');
    print('3. Statistika');
    print('4. Tarqatma shablonlari');
    print('0. Chiqish');
    final choice = ask('>');
    try {
      switch (choice) {
        case '1':
          sendFlow(hub);
          break;
        case '2':
          hub.showHistory();
          break;
        case '3':
          hub.showStats();
          break;
        case '4':
          templateFlow(hub);
          break;
        case '0':
          print('Xayr!');
          return;
        default:
          print("Noto'g'ri tanlov.");
      }
    } on ArgumentError catch (e) {
      print('Xato: ${e.message}');
    }
  }
}

List<String> parseExtras(String raw) => raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .where((s) => s.isNotEmpty)
    .toList();

void sendFlow(NotifyHub hub) {
  print('Mavjud qabul qiluvchilar: ${hub.recipientNames.join(', ')}');
  final type = ask('Tur (alert / reminder / promo)').toLowerCase();
  final locale = ask('Til (uz / ru / en)').toLowerCase();
  final channel = ask('Kanal (console / file / telegram / sms)').toLowerCase();
  final to = ask('Qabul qiluvchi (ism yoki guruh)');
  final text = ask('Matn');
  final extras =
      parseExtras(ask("Qo'shimchalar (timestamp, signature, encrypt, urgent)"));

  print('');
  final r = hub.send(
      type: type,
      locale: locale,
      channel: channel,
      to: to,
      text: text,
      extras: extras);
  print('Yuborildi: ${r.total} tadan ${r.ok} tasi');
}

void templateFlow(NotifyHub hub) {
  final list = hub.templates;
  for (var i = 0; i < list.length; i++) {
    final t = list[i];
    print('${i + 1}. ${t.title} [${t.type}, ${t.locale}, ${t.channel}] '
        '→ ${t.recipient.name}: "${t.text}"');
  }
  final n = int.tryParse(ask('Shablon raqami (0 - orqaga)')) ?? 0;
  if (n < 1 || n > list.length) return;

  final newText = ask("Yangi matn (bo'sh qoldirsangiz, o'zgarmaydi)");
  final newTo = ask("Yangi qabul qiluvchi (bo'sh qoldirsangiz, o'zgarmaydi)");
  print('');
  final r = hub.sendFromTemplate(n - 1,
      text: newText.isEmpty ? null : newText,
      to: newTo.isEmpty ? null : newTo);
  print('Yuborildi: ${r.total} tadan ${r.ok} tasi');
}
