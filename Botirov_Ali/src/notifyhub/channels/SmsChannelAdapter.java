package notifyhub.channels;

import java.nio.charset.StandardCharsets;

import notifyhub.notifications.NotificationType;
import notifyhub.recipients.User;

// Adapter: makes the untouchable LegacySmsGateway look like a Channel.
public class SmsChannelAdapter implements Channel {
    private final LegacySmsGateway gateway;

    public SmsChannelAdapter(LegacySmsGateway gateway) {
        this.gateway = gateway;
    }

    @Override
    public String name() {
        return "sms";
    }

    @Override
    public boolean send(User recipient, String text, NotificationType type) {
        byte[] payload = text.getBytes(StandardCharsets.UTF_8);
        int status = gateway.sendSms(recipient.phone(), payload, priorityCode(type));
        if (status != 200) {
            System.out.println("[SMS] failed for " + recipient.name() + " (code " + status + ")");
        }
        return status == 200;
    }

    private int priorityCode(NotificationType type) {
        return switch (type) {
            case ALERT -> 1;
            case REMINDER -> 2;
            case PROMO -> 3;
        };
    }
}
