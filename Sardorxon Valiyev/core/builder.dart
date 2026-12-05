import '../channels/base.dart';
import '../channels/channel_factory.dart';
import '../decorators/message_decorators.dart';
import '../locales/factories.dart';
import '../notifications/base.dart';
import '../notifications/notification_type.dart';
import '../notifications/types.dart';
import '../recipients/recipients.dart';

/// Builder natijasi: yuborishga tayyor tarqatma.
class Dispatch {
  const Dispatch({
    required this.notification,
    required this.recipient,
    required this.text,
    required this.extras,
  });

  final Notification notification;
  final Recipient recipient;
  final String text;
  final List<Extra> extras;
}

// ============================================================================
// BUILDER (bonus) — tarqatmani bosqichma-bosqich yig'ish.
//
// Nima uchun: bitta yuborish uchun 6 ta qism kerak (tur, til, kanal,
// qabul qiluvchi, matn, qo'shimchalar). Ularning ba'zilari ixtiyoriy,
// qo'shimchalarning tartibi esa muhim. Ko'p parametrli konstruktor o'rniga
// o'qilishi oson zanjir ishlatiladi:
//
//   NotificationBuilder()
//       .type('alert').locale('uz').channel('sms')
//       .to(group).text('...').withTimestamp().build();
//
// `build()` majburiy maydonlar to'ldirilganini tekshiradi va Bridge
// obyektini (`Notification` + `Channel`) shu yerda yig'adi.
// ============================================================================

class NotificationBuilder {
  NotificationBuilder({Channel Function(String name)? channelLookup})
      : _channelLookup = channelLookup ?? ChannelFactory.create;

  final Channel Function(String name) _channelLookup;

  NotificationType? _type;
  LocaleFactory _locale = const UzFactory();
  Channel? _channel;
  Recipient? _recipient;
  String? _text;
  final List<Extra> _extras = [];

  NotificationBuilder type(String name) {
    final type = NotificationType.values.asNameMap()[name.trim().toLowerCase()];
    if (type == null) {
      throw ArgumentError.value(name, 'tur', "Noma'lum bildirishnoma turi");
    }
    _type = type;
    return this;
  }

  NotificationBuilder locale(String code) {
    final factory = localeFactories[code.trim().toLowerCase()];
    if (factory == null) throw ArgumentError.value(code, 'til', "Noma'lum til");
    _locale = factory;
    return this;
  }

  NotificationBuilder channel(String name) {
    _channel = _channelLookup(name);
    return this;
  }

  NotificationBuilder to(Recipient recipient) {
    _recipient = recipient;
    return this;
  }

  NotificationBuilder text(String text) {
    _text = text;
    return this;
  }

  NotificationBuilder withTimestamp() => withExtra(Extra.timestamp);
  NotificationBuilder withSignature() => withExtra(Extra.signature);
  NotificationBuilder encrypted() => withExtra(Extra.encrypt);
  NotificationBuilder urgent() => withExtra(Extra.urgent);

  NotificationBuilder withExtra(Extra extra) {
    _extras.add(extra);
    return this;
  }

  NotificationBuilder withExtras(Iterable<Extra> extras) {
    _extras.addAll(extras);
    return this;
  }

  Dispatch build() {
    final missing = [
      if (_type == null) 'type',
      if (_channel == null) 'channel',
      if (_recipient == null) 'to',
      if (_text == null || _text!.trim().isEmpty) 'text',
    ];
    if (missing.isNotEmpty) {
      throw StateError("To'ldirilmagan maydonlar: ${missing.join(', ')}");
    }

    return Dispatch(
      notification: createNotification(_type!, _channel!, _locale),
      recipient: _recipient!,
      text: _text!.trim(),
      extras: List.unmodifiable(_extras),
    );
  }
}
