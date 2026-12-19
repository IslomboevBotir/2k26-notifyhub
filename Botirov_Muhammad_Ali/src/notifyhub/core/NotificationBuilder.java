package notifyhub.core;

import java.util.ArrayList;
import java.util.List;

import notifyhub.channels.ChannelFactory;
import notifyhub.locales.LocaleFactory;
import notifyhub.messages.Extra;
import notifyhub.notifications.NotificationType;
import notifyhub.recipients.Recipient;

// Builder: assembles a mailing step by step and checks it before sending.
public class NotificationBuilder {
    private NotificationType type;
    private String locale = "en";
    private String channel = "console";
    private Recipient recipient;
    private String text;
    private final List<Extra> extras = new ArrayList<>();

    public NotificationBuilder type(String type) {
        this.type = NotificationType.of(type);
        return this;
    }

    public NotificationBuilder locale(String locale) {
        LocaleFactory.of(locale);
        this.locale = locale.trim().toLowerCase();
        return this;
    }

    public NotificationBuilder channel(String channel) {
        ChannelFactory.create(channel);
        this.channel = channel.trim().toLowerCase();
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

    public NotificationBuilder with(Extra extra) {
        extras.add(extra);
        return this;
    }

    public NotificationBuilder withTimestamp() {
        return with(Extra.TIMESTAMP);
    }

    public NotificationBuilder withSignature() {
        return with(Extra.SIGNATURE);
    }

    public NotificationBuilder withEncryption() {
        return with(Extra.ENCRYPT);
    }

    public NotificationBuilder urgent() {
        return with(Extra.URGENT);
    }

    public Mailing build() {
        if (type == null) {
            throw new IllegalStateException("Type is required");
        }
        if (recipient == null) {
            throw new IllegalStateException("Recipient is required");
        }
        if (text == null || text.isBlank()) {
            throw new IllegalStateException("Text is required");
        }
        return new Mailing(type, locale, channel, recipient, text, extras);
    }
}
