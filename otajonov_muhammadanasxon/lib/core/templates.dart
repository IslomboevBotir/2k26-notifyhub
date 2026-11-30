import '../recipients/recipients.dart';

class BroadcastTemplate {
  final String title;
  final String type;
  final String locale;
  final String channel;
  final List<String> extras;
  final String text;
  final Recipient recipient;

  BroadcastTemplate({
    required this.title,
    required this.type,
    required this.locale,
    required this.channel,
    required this.extras,
    required this.text,
    required this.recipient,
  });

  BroadcastTemplate clone({String? text, Recipient? recipient}) {
    return BroadcastTemplate(
      title: title,
      type: type,
      locale: locale,
      channel: channel,
      extras: List<String>.of(extras),
      text: text ?? this.text,
      recipient: recipient ?? this.recipient,
    );
  }
}
