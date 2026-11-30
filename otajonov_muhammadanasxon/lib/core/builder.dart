import '../channels/channel_factory.dart';
import '../decorators/message_decorators.dart';
import '../locales/factories.dart';
import '../notifications/base.dart';
import '../notifications/types.dart';
import '../recipients/recipients.dart';
import 'templates.dart';

class NotificationBuilder {
  String? _type;
  String? _locale;
  String? _channel;
  String? _text;
  Recipient? _to;
  final List<String> _extras = [];

  NotificationBuilder();

  NotificationBuilder.fromTemplate(BroadcastTemplate t) {
    _type = t.type;
    _locale = t.locale;
    _channel = t.channel;
    _text = t.text;
    _to = t.recipient;
    _extras.addAll(t.extras);
  }

  NotificationBuilder type(String v) {
    _type = v;
    return this;
  }

  NotificationBuilder locale(String v) {
    _locale = v;
    return this;
  }

  NotificationBuilder channel(String v) {
    _channel = v;
    return this;
  }

  NotificationBuilder to(Recipient v) {
    _to = v;
    return this;
  }

  NotificationBuilder text(String v) {
    _text = v;
    return this;
  }

  NotificationBuilder withTimestamp() => _addExtra('timestamp');
  NotificationBuilder withSignature() => _addExtra('signature');
  NotificationBuilder withEncrypt() => _addExtra('encrypt');
  NotificationBuilder withUrgent() => _addExtra('urgent');

  NotificationBuilder withExtra(String name) => _addExtra(name);

  NotificationBuilder _addExtra(String name) {
    _extras.add(name);
    return this;
  }

  Notification build() {
    final type = _require(_type, 'tur');
    final locale = _require(_locale, 'til');
    final channelName = _require(_channel, 'kanal');
    final text = _require(_text, 'matn');
    final to = _require(_to, 'qabul qiluvchi');

    final factory = LocaleFactory.byCode(locale);
    final String rendered;
    switch (type) {
      case 'alert':
        rendered = factory.createAlertTemplate().render(text);
        break;
      case 'reminder':
        rendered = factory.createReminderTemplate().render(text);
        break;
      case 'promo':
        rendered = factory.createPromoTemplate().render(text);
        break;
      default:
        throw ArgumentError("Noma'lum tur: '$type' (alert / reminder / promo)");
    }

    Message message = PlainMessage(rendered);
    for (final extra in _extras) {
      message = _decorate(message, extra);
    }

    final channel = ChannelFactory.create(channelName);

    switch (type) {
      case 'alert':
        return AlertNotification(channel, message, to);
      case 'reminder':
        return ReminderNotification(channel, message, to);
      default:
        return PromoNotification(channel, message, to);
    }
  }

  Message _decorate(Message m, String name) {
    switch (name) {
      case 'timestamp':
        return TimestampDecorator(m);
      case 'signature':
        return SignatureDecorator(m);
      case 'encrypt':
        return EncryptDecorator(m);
      case 'urgent':
        return UrgentDecorator(m);
      default:
        throw ArgumentError(
            "Noma'lum qo'shimcha: '$name' (timestamp / signature / encrypt / urgent)");
    }
  }

  T _require<T>(T? value, String field) {
    if (value == null || (value is String && value.isEmpty)) {
      throw ArgumentError('$field kiritilmagan');
    }
    return value;
  }
}
