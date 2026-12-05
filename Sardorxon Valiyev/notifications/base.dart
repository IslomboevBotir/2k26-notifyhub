import '../channels/base.dart';
import '../decorators/message_decorators.dart';
import '../locales/factories.dart';
import '../recipients/recipients.dart';
import 'notification_type.dart';

// ============================================================================
// BRIDGE — abstraksiya tomoni (Abstraction).
//
// `Notification` NIMA yuborilishini biladi: turi, shabloni va tili.
// QANDAY yetkazilishini esa konstruktorda berilgan `Channel` ga topshiradi.
// Bu ikki ierarxiya bir-biridan mustaqil kengayadi:
//   3 ta tur + 4 ta kanal = 7 ta klass,
// oddiy merosda esa 3 × 4 = 12 ta klass kerak bo'lardi (TelegramAlert,
// SmsAlert, FileReminder, ...). Har yangi kanal yana 3 ta klass qo'shardi.
//
// Boshqa patternlar bilan bog'lanishi:
//   • shablon va imzo `LocaleFactory` dan olinadi (Abstract Factory);
//   • matn qo'shimchalar bilan o'raladi (Decorator);
//   • kanal SMS bo'lsa, u `SmsChannelAdapter` (Adapter) bo'ladi.
// ============================================================================

abstract class Notification {
  Notification(this.channel, this.locale);

  /// Bridge'ning "ko'prigi": realizatsiyaga havola.
  final Channel channel;

  /// Bitta til oilasi. Shablon ham, imzo ham shu fabrikadan olinadi.
  final LocaleFactory locale;

  NotificationType get type;

  /// Har bir tur fabrikadan o'ziga mos shablonni so'raydi.
  MessageTemplate createTemplate();

  /// Shablon va qo'shimchalardan tayyor xabarni yig'adi.
  Message compose(String text, List<Extra> extras, {DateTime? time}) =>
      applyExtras(
        TextMessage(createTemplate().render(text)),
        extras,
        signature: locale.signature,
        time: time ?? DateTime.now(),
      );

  /// Yetkazishni realizatsiyaga topshiradi.
  bool sendTo(User user, Message message) =>
      channel.send(user, message.content, type: type);
}
