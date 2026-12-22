/// BUILDER pattern — bildirishnomani qadam-baqadam yig'ish.
///
/// Nima uchun shu yerda: bildirishnoma yaratish uchun ko'p qism kerak —
/// tur, til, kanal, qabul qiluvchi, matn va ixtiyoriy qo'shimchalar
/// (decorator'lar). 8-10 parametrli konstruktor o'qib bo'lmas va xatoga
/// moyil bo'lardi.
///
/// Qanday muammoni hal qiladi:
///   * zanjirli (fluent) API: `.type('alert').locale('uz').channel('sms')...`;
///   * qo'shimchalar CHAQIRILGAN TARTIBDA o'raladi (Decorator tartibi);
///   * shablon ham, imzo ham BITTA til fabrikasidan olinadi (Abstract
///     Factory) — tillar aralashmaydi;
///   * kanal Factory Method orqali yaratiladi;
///   * [build] barcha ma'lumotni tekshiradi va noto'g'ri bo'lsa
///     [BuilderException] tashlaydi — yarim tayyor obyekt chiqmaydi.
library;

import 'package:notifyhub/channels/channel.dart';
import 'package:notifyhub/channels/channel_factory.dart';
import 'package:notifyhub/decorators/message_decorators.dart';
import 'package:notifyhub/locales/factories.dart';
import 'package:notifyhub/notifications/notification.dart';
import 'package:notifyhub/notifications/types.dart';
import 'package:notifyhub/recipients/recipients.dart';

class BuilderException implements Exception {
  BuilderException(this.message);

  final String message;

  @override
  String toString() => message;
}

enum _Extra { timestamp, signature, encryptBase64, encryptCaesar, urgent }

class NotificationBuilder {
  static const List<String> types = ['alert', 'reminder', 'promo'];

  /// Matnli qo'shimcha nomlari (konsol menyusi va shablonlar uchun).
  static const Map<String, _Extra> _extraNames = {
    'timestamp': _Extra.timestamp,
    'signature': _Extra.signature,
    'encrypt': _Extra.encryptBase64,
    'caesar': _Extra.encryptCaesar,
    'urgent': _Extra.urgent,
  };

  static List<String> get extras => List.unmodifiable(_extraNames.keys);

  String? _type;
  String? _locale;
  String? _channel;
  Recipient? _recipient;
  String? _text;
  final List<_Extra> _extras = [];

  NotificationBuilder type(String value) {
    _type = value.trim().toLowerCase();
    return this;
  }

  NotificationBuilder locale(String value) {
    _locale = value.trim().toLowerCase();
    return this;
  }

  NotificationBuilder channel(String value) {
    _channel = value.trim().toLowerCase();
    return this;
  }

  NotificationBuilder to(Recipient recipient) {
    _recipient = recipient;
    return this;
  }

  NotificationBuilder text(String value) {
    _text = value;
    return this;
  }

  NotificationBuilder withTimestamp() => _add(_Extra.timestamp);

  NotificationBuilder withSignature() => _add(_Extra.signature);

  NotificationBuilder encrypted({EncryptionMode mode = EncryptionMode.base64}) =>
      _add(mode == EncryptionMode.base64
          ? _Extra.encryptBase64
          : _Extra.encryptCaesar);

  NotificationBuilder urgent() => _add(_Extra.urgent);

  /// Qo'shimchani nomi bo'yicha qo'shadi ('timestamp', 'encrypt', ...).
  NotificationBuilder extra(String name) {
    final extra = _extraNames[name.trim().toLowerCase()];
    if (extra == null) {
      throw BuilderException("Noma'lum qo'shimcha: '$name'. "
          'Mavjudlari: ${extras.join(', ')}');
    }
    return _add(extra);
  }

  NotificationBuilder _add(_Extra extra) {
    _extras.add(extra);
    return this;
  }

  /// Tekshiradi va tayyor [Notification] qaytaradi.
  Notification build() {
    final type = _requireType();
    final factory = _requireLocale();
    final channel = _requireChannel();
    final recipient = _requireRecipient();
    final text = _requireText();

    final base = Message(_templateFor(type, factory).render(text));
    final message = _decorate(base, factory);
    return _create(type, channel, recipient, message);
  }

  // ---- tekshiruvlar --------------------------------------------------------

  String _requireType() {
    final type = _type;
    if (type == null) throw BuilderException("Tur ko'rsatilmagan");
    if (!types.contains(type)) {
      throw BuilderException("Noma'lum tur: '$type'. "
          'Mavjudlari: ${types.join(', ')}');
    }
    return type;
  }

  LocaleFactory _requireLocale() {
    final code = _locale;
    if (code == null) throw BuilderException("Til ko'rsatilmagan");
    final factory = LocaleFactory.forCode(code);
    if (factory == null) {
      throw BuilderException("Noma'lum til: '$code'. "
          'Mavjudlari: ${LocaleFactory.codes.join(', ')}');
    }
    return factory;
  }

  Channel _requireChannel() {
    final name = _channel;
    if (name == null) throw BuilderException("Kanal ko'rsatilmagan");
    try {
      return ChannelFactory.create(name);
    } on UnknownChannelException catch (e) {
      throw BuilderException(e.toString());
    }
  }

  Recipient _requireRecipient() {
    final recipient = _recipient;
    if (recipient == null) {
      throw BuilderException("Qabul qiluvchi ko'rsatilmagan");
    }
    if (recipient.getUsers().isEmpty) {
      throw BuilderException("'${recipient.name}' ichida hech kim yo'q");
    }
    return recipient;
  }

  String _requireText() {
    final text = _text?.trim() ?? '';
    if (text.isEmpty) throw BuilderException("Matn bo'sh bo'lmasligi kerak");
    return text;
  }

  // ---- yig'ish -------------------------------------------------------------

  MessageTemplate _templateFor(String type, LocaleFactory factory) =>
      switch (type) {
        'alert' => factory.createAlertTemplate(),
        'reminder' => factory.createReminderTemplate(),
        _ => factory.createPromoTemplate(),
      };

  MessageComponent _decorate(MessageComponent base, LocaleFactory factory) {
    var message = base;
    for (final extra in _extras) {
      message = switch (extra) {
        _Extra.timestamp => TimestampDecorator(message),
        _Extra.signature => SignatureDecorator(message, factory.signature()),
        _Extra.encryptBase64 => EncryptDecorator(message),
        _Extra.encryptCaesar =>
          EncryptDecorator(message, mode: EncryptionMode.caesar),
        _Extra.urgent => UrgentDecorator(message),
      };
    }
    return message;
  }

  Notification _create(
    String type,
    Channel channel,
    Recipient recipient,
    MessageComponent message,
  ) =>
      switch (type) {
        'alert' => AlertNotification(
            channel: channel, recipient: recipient, message: message),
        'reminder' => ReminderNotification(
            channel: channel, recipient: recipient, message: message),
        _ => PromoNotification(
            channel: channel, recipient: recipient, message: message),
      };
}
