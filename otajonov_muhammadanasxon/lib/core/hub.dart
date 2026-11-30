import '../recipients/recipients.dart';
import 'builder.dart';
import 'history.dart';
import 'templates.dart';
import '../notifications/base.dart';

class NotifyHub {
  final Map<String, Recipient> _directory = {};
  final List<BroadcastTemplate> _templates = [];
  final NotificationHistory _history = NotificationHistory();

  NotifyHub() {
    _seedDemoData();
  }

  List<String> get recipientNames => _directory.keys.toList();
  List<BroadcastTemplate> get templates => List.unmodifiable(_templates);

  DeliveryResult send({
    required String type,
    required String locale,
    required String channel,
    required String to,
    required String text,
    List<String> extras = const [],
  }) {
    final builder = NotificationBuilder()
        .type(type)
        .locale(locale)
        .channel(channel)
        .to(_find(to))
        .text(text);
    for (final e in extras) {
      builder.withExtra(e);
    }
    return builder.build().deliver();
  }

  DeliveryResult sendFromTemplate(int index, {String? text, String? to}) {
    if (index < 0 || index >= _templates.length) {
      throw ArgumentError('Bunday shablon yo\'q');
    }
    final copy = _templates[index]
        .clone(text: text, recipient: to == null ? null : _find(to));
    return NotificationBuilder.fromTemplate(copy).build().deliver();
  }

  void showHistory() => _history.show();
  void showStats() => _history.showStats();

  Recipient _find(String name) {
    final r = _directory[name.trim().toLowerCase()];
    if (r == null) {
      throw ArgumentError(
          "Qabul qiluvchi topilmadi: '$name'. Mavjudlari: ${recipientNames.join(', ')}");
    }
    return r;
  }

  void _seedDemoData() {
    final ali = User('Ali', phone: '+998901112233', telegram: 'ali_dev');
    final vali = User('Vali', phone: '+998907778899', telegram: 'vali_uz');
    final sardor = User('Sardor', phone: '+998935554433', telegram: '');
    final dilnoza = User('Dilnoza', phone: '+99890123', telegram: 'dilnoza_s');

    final g301 = Group('310-guruh').add(ali).add(vali);
    final g302 = Group('309-guruh').add(sardor).add(dilnoza);
    final kurs3 = Group('3-kurs').add(g301).add(g302);

    for (final r in <Recipient>[ali, vali, sardor, dilnoza, g301, g302, kurs3]) {
      _directory[r.name.toLowerCase()] = r;
    }

    _templates.addAll([
      BroadcastTemplate(
        title: 'Haftalik eslatma',
        type: 'reminder',
        locale: 'uz',
        channel: 'sms',
        extras: ['timestamp', 'signature'],
        text: "Bu hafta dars jadvali o'zgarmadi",
        recipient: kurs3,
      ),
      BroadcastTemplate(
        title: 'Server ogohlantirishi',
        type: 'alert',
        locale: 'en',
        channel: 'telegram',
        extras: ['urgent'],
        text: 'Server is down',
        recipient: g301,
      ),
      BroadcastTemplate(
        title: 'Aksiya',
        type: 'promo',
        locale: 'ru',
        channel: 'console',
        extras: ['signature'],
        text: 'Скидка 20% на все курсы',
        recipient: g302,
      ),
    ]);
  }
}
