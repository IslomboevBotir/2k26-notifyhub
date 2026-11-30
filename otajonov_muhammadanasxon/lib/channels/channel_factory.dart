import 'channel.dart';
import 'console.dart';
import 'file.dart';
import 'sms_adapter.dart';
import 'telegram.dart';

class ChannelFactory {
  static Channel create(String name) {
    switch (name) {
      case 'console':
        return ConsoleChannel();
      case 'file':
        return FileChannel();
      case 'telegram':
        return TelegramChannel();
      case 'sms':
        return SmsChannelAdapter(LegacySmsGateway());
      default:
        throw ArgumentError(
            "Noma'lum kanal: '$name' (console / file / telegram / sms)");
    }
  }
}
