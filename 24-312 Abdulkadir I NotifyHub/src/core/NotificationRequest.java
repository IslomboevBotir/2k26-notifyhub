package core;

import notifications.Notification;
import recipients.Recipient;

// Builder yaratgan bildirishnoma sozlamalarini saqlaydi.
public class NotificationRequest {

    private final Notification notification;
    private final Recipient recipient;
    private final String locale;
    private final String text;

    private final boolean timestamp;
    private final boolean signature;
    private final boolean encrypt;
    private final boolean urgent;

    public NotificationRequest(
            Notification notification,
            Recipient recipient,
            String locale,
            String text,
            boolean timestamp,
            boolean signature,
            boolean encrypt,
            boolean urgent) {

        this.notification = notification;
        this.recipient = recipient;
        this.locale = locale;
        this.text = text;
        this.timestamp = timestamp;
        this.signature = signature;
        this.encrypt = encrypt;
        this.urgent = urgent;
    }

    public Notification getNotification() {
        return notification;
    }

    public Recipient getRecipient() {
        return recipient;
    }

    public String getLocale() {
        return locale;
    }

    public String getText() {
        return text;
    }

    public boolean hasTimestamp() {
        return timestamp;
    }

    public boolean hasSignature() {
        return signature;
    }

    public boolean hasEncrypt() {
        return encrypt;
    }

    public boolean hasUrgent() {
        return urgent;
    }
}
