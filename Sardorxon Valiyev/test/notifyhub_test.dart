import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:test/test.dart';

import '../channels/base.dart';
import '../channels/channel_factory.dart';
import '../channels/console.dart';
import '../channels/legacy_sms_gateway.dart';
import '../channels/sms_adapter.dart';
import '../channels/telegram.dart';
import '../core/builder.dart';
import '../core/history.dart';
import '../core/hub.dart';
import '../core/templates.dart';
import '../decorators/message_decorators.dart';
import '../locales/factories.dart';
import '../notifications/notification_type.dart';
import '../notifications/types.dart';
import '../recipients/directory.dart';
import '../recipients/recipients.dart';

/// Shlyuzga nima kelganini yozib oladigan yordamchi (asl klass o'zgarmaydi).
class _SpyGateway extends LegacySmsGateway {
  _SpyGateway() : super(out: StringBuffer());
  final calls = <(String, String, int)>[];

  @override
  int sendSms(String phone, Uint8List payload, int priorityCode) {
    calls.add((phone, utf8.decode(payload), priorityCode));
    return super.sendSms(phone, payload, priorityCode);
  }
}

void main() {
  final time = DateTime(2026, 11, 7, 15, 30);
  final sardor = User('Sardor', phone: '+998901112233', telegram: '@sardor');

  group('Abstract Factory', () {
    test('har bir til o\'z shablonlarini beradi', () {
      expect(
          const UzFactory().createAlertTemplate().render('Server ishlamayapti'),
          '⚠️ DIQQAT: Server ishlamayapti');
      expect(const RuFactory().createReminderTemplate().render('x'),
          '🔔 Напоминание: x');
      expect(
          const EnFactory().createPromoTemplate().render('x'), '🎁 Promo: x');
    });

    test('shablon va imzo bitta tilda bo\'ladi', () {
      final n = ReminderNotification(TelegramChannel(), const RuFactory());
      final text = n.compose('Экзамен', [Extra.signature], time: time).content;
      expect(text, '🔔 Напоминание: Экзамен — Команда NotifyHub');
    });
  });

  group('Decorator', () {
    test('tartib bo\'yicha o\'raydi', () {
      final m = SignatureDecorator(
        TimestampDecorator(const TextMessage("Dars ko'chirildi"), time: time),
        'NotifyHub jamoasi',
      );
      expect(
          m.content, "Dars ko'chirildi [07.11.2026 15:30] — NotifyHub jamoasi");
    });

    test('urgent va encrypt', () {
      expect(const UrgentDecorator(TextMessage('salom')).content, '🔴 SALOM');
      final encrypted =
          const EncryptDecorator(TextMessage('Привет 👋')).content;
      expect(EncryptDecorator.decrypt(encrypted), 'Привет 👋');
    });
  });

  group('Adapter', () {
    test('tur → priority_code, matn → bytes, 200 → true', () {
      final gateway = _SpyGateway();
      final sms = SmsChannelAdapter(gateway);

      expect(sms.send(sardor, 'Salom', type: NotificationType.alert), isTrue);
      sms.send(sardor, 'x', type: NotificationType.reminder);
      sms.send(sardor, 'x', type: NotificationType.promo);

      expect(gateway.calls.map((c) => c.$3), [1, 2, 3]);
      expect(gateway.calls.first, ('+998901112233', 'Salom', 1));
    });

    test('400 yoki telefon yo\'qligi → false', () {
      final sms = SmsChannelAdapter(_SpyGateway());
      expect(
          sms.send(User('X', phone: '123'), 'a', type: NotificationType.alert),
          isFalse);
      expect(sms.send(User('Y'), 'a', type: NotificationType.alert), isFalse);
    });
  });

  group('Bridge', () {
    test('istalgan tur istalgan kanal bilan ishlaydi', () {
      final out = StringBuffer();
      final channel = ConsoleChannel(out: out);
      for (final type in NotificationType.values) {
        final n = createNotification(type, channel, const EnFactory());
        n.sendTo(sardor, n.compose('hi', const []));
      }
      expect(out.toString().trim().split('\n'), [
        '[CONSOLE → Sardor] ⚠️ ATTENTION: hi',
        '[CONSOLE → Sardor] 🔔 Reminder: hi',
        '[CONSOLE → Sardor] 🎁 Promo: hi',
      ]);
    });
  });

  group('Composite', () {
    test('guruh ichidagi guruhlar rekursiv ochiladi, takror yo\'q', () {
      final root = buildDirectory();
      expect(root.find('3-kurs')!.users.map((u) => u.name), [
        'Sardorxon Valiyev',
        'Aziz Karimov',
        'Malika Yusupova',
        'Jasur Rahimov'
      ]);
      // Sardorxon 301-guruhda ham, Adminlar'da ham bor — bir marta keladi.
      expect(root.users.length, 5);
    });
  });

  group('Singleton', () {
    test('har doim bitta obyekt', () {
      expect(identical(NotificationHistory(), NotificationHistory.instance),
          isTrue);
    });
  });

  group('Builder', () {
    test('majburiy maydonlarsiz build() xato beradi', () {
      expect(
          () => NotificationBuilder().type('alert').build(), throwsStateError);
    });

    test("noma'lum kanal xato beradi", () {
      expect(() => ChannelFactory.create('fax'), throwsArgumentError);
    });
  });

  group('Prototype', () {
    test('clone() aslini o\'zgartirmaydi', () {
      final registry = TemplateRegistry();
      final copy = registry.get('Haftalik eslatma').clone(text: 'Yangi matn');
      expect(copy.text, 'Yangi matn');
      expect(copy.channel, 'telegram');
      expect(registry.get('Haftalik eslatma').text,
          'Haftalik dars jadvalini tekshirib chiqing');
    });
  });

  group('Facade (to\'liq oqim)', () {
    late NotifyHub hub;
    late StringBuffer out;
    final history = NotificationHistory();

    setUp(() {
      history.clear();
      out = StringBuffer();
      hub = NotifyHub(
        out: out,
        channels: <String, Channel>{
          'console': ConsoleChannel(out: out),
          'telegram': TelegramChannel(out: out),
          'sms': SmsChannelAdapter(LegacySmsGateway(out: out)),
        },
      );
    });

    test('guruhga SMS: 301-guruh → 2 tadan 2 tasi', () {
      final report = hub.send(
        type: 'reminder',
        locale: 'uz',
        channel: 'sms',
        recipient: '301-guruh',
        text: 'Ertaga imtihon soat 9:00 da',
        extras: [Extra.signature],
      );
      expect((report.total, report.delivered), (2, 2));
      expect(
          out.toString(),
          contains(
              '[SMS → +998907778899] 🔔 Eslatma: Ertaga imtihon soat 9:00 da — NotifyHub jamoasi'));
    });

    test('noto\'g\'ri raqam statistikada xato bo\'lib chiqadi', () {
      final report = hub.send(
        type: 'alert',
        locale: 'en',
        channel: 'sms',
        recipient: '302-guruh',
        text: 'Test',
      );
      expect(report.failedRecipients, ['Jasur Rahimov']);

      final stats = history.stats(channels: hub.channelNames);
      expect(stats.total, 2);
      expect(stats.failed, 1);
      expect(stats.byChannel['sms'], 2);
      expect(stats.byType[NotificationType.alert], 2);
    });

    test('shablon nusxasi yuboriladi', () {
      final report = hub.sendTemplate('Server nosozligi', recipient: 'Admin');
      expect(report.delivered, 1);
      expect(out.toString(),
          contains('🔴 ⚠️ ATTENTION: SERVER IS NOT RESPONDING'));
    });

    test('file kanali faylga yozadi', () {
      final dir = Directory.systemTemp.createTempSync('notifyhub_test');
      final log = File('${dir.path}/notifications.log');
      final fileHub = NotifyHub(logFile: log, out: StringBuffer());
      fileHub.send(
        type: 'promo',
        locale: 'uz',
        channel: 'file',
        recipient: 'Aziz Karimov',
        text: 'Chegirma',
      );
      expect(log.readAsStringSync(),
          contains('[FILE → Aziz Karimov] 🎁 Aksiya: Chegirma'));
      dir.deleteSync(recursive: true);
    });
  });
}
