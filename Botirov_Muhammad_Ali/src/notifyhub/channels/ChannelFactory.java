package notifyhub.channels;

import java.nio.file.Path;

// Factory Method: creates a channel from the name the user typed.
public final class ChannelFactory {
    private ChannelFactory() {
    }

    public static Channel create(String name) {
        return switch (name.trim().toLowerCase()) {
            case "console" -> new ConsoleChannel();
            case "file" -> new FileChannel(Path.of("notifications.log"));
            case "telegram" -> new TelegramChannel();
            case "sms" -> new SmsChannelAdapter(new LegacySmsGateway());
            default -> throw new IllegalArgumentException("Unknown channel: " + name);
        };
    }
}
