package core;

import channels.Channel;
import notifications.*;
import recipients.Recipient;

// Builder Pattern: bildirishnoma parametrlarini bosqichma-bosqich sozlaydi.
public class NotificationBuilder {

    private String type;
    private String locale = "uz";
    private Channel channel;
    private Recipient recipient;
    private String text;

    private boolean timestamp;
    private boolean signature;
    private boolean encrypt;
    private boolean urgent;

    public NotificationBuilder type(String type) {
        this.type = type.toLowerCase();
        return this;
    }

    public NotificationBuilder locale(String locale) {
        this.locale = locale.toLowerCase();
        return this;
    }

    public NotificationBuilder channel(Channel channel) {
        this.channel = channel;
        return this;
    }

    public NotificationBuilder to(Recipient recipient) {
        this.recipient = recipient;
        return this;
    }

    public NotificationBuilder text(String text) {
        this.text = text;
        return this;
    }

    public NotificationBuilder withTimestamp() {
        this.timestamp = true;
        return this;
    }

    public NotificationBuilder withSignature() {
        this.signature = true;
        return this;
    }

    public NotificationBuilder withEncrypt() {
        this.encrypt = true;
        return this;
    }

    public NotificationBuilder withUrgent() {
        this.urgent = true;
        return this;
    }

    public NotificationRequest build() {

        if (type == null || channel == null ||
                recipient == null || text == null ||
                text.isBlank()) {
            throw new IllegalStateException(
                    "Barcha majburiy maydonlarni to'ldiring!"
            );
        }

        Notification notification;

        switch (type) {
            case "alert":
                notification = new AlertNotification(channel);
                break;

            case "reminder":
                notification = new ReminderNotification(channel);
                break;

            case "promo":
                notification = new PromoNotification(channel);
                break;

            default:
                throw new IllegalArgumentException(
                        "Noto'g'ri bildirishnoma turi: " + type
                );
        }

        if (!locale.equals("uz") &&
                !locale.equals("ru") &&
                !locale.equals("en")) {
            throw new IllegalArgumentException("Noto'g'ri til!");
        }

        return new NotificationRequest(
                notification,
                recipient,
                locale,
                text,
                timestamp,
                signature,
                encrypt,
                urgent
        );
    }
}
