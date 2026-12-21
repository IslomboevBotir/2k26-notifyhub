package notifyhub.core;

import java.util.List;

import notifyhub.messages.Extra;
import notifyhub.notifications.NotificationType;
import notifyhub.recipients.Recipient;

// Prototype: a saved mailing is cloned, then only the text or recipient is changed.
public class Mailing implements Cloneable {
    private final NotificationType type;
    private final String locale;
    private final String channel;
    private final List<Extra> extras;
    private Recipient recipient;
    private String text;

    Mailing(NotificationType type, String locale, String channel, Recipient recipient, String text, List<Extra> extras) {
        this.type = type;
        this.locale = locale;
        this.channel = channel;
        this.recipient = recipient;
        this.text = text;
        this.extras = List.copyOf(extras);
    }

    public NotificationType type() {
        return type;
    }

    public String locale() {
        return locale;
    }

    public String channel() {
        return channel;
    }

    public Recipient recipient() {
        return recipient;
    }

    public String text() {
        return text;
    }

    public List<Extra> extras() {
        return extras;
    }

    public Mailing recipient(Recipient recipient) {
        this.recipient = recipient;
        return this;
    }

    public Mailing text(String text) {
        this.text = text;
        return this;
    }

    @Override
    public Mailing clone() {
        try {
            return (Mailing) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }

    @Override
    public String toString() {
        return "%s / %s / %s → %s: \"%s\" %s".formatted(
                type.label(), locale, channel, recipient.name(), text, extras);
    }
}
