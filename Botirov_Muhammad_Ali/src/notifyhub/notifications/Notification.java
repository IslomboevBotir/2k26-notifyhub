package notifyhub.notifications;

import java.util.List;

import notifyhub.channels.Channel;
import notifyhub.history.NotificationHistory;
import notifyhub.locales.LocaleFactory;
import notifyhub.locales.MessageTemplate;
import notifyhub.messages.Message;
import notifyhub.recipients.Recipient;
import notifyhub.recipients.User;

// Bridge: the notification type is the abstraction, the Channel is the implementation.
public abstract class Notification {
    protected final Channel channel;

    protected Notification(Channel channel) {
        this.channel = channel;
    }

    public abstract NotificationType type();

    public abstract MessageTemplate template(LocaleFactory locale);

    public SendReport send(Recipient recipient, Message message) {
        List<User> users = recipient.users();
        NotificationHistory history = NotificationHistory.getInstance();
        int sent = 0;
        for (User user : users) {
            boolean ok = channel.send(user, message.text(), type());
            history.record(type(), channel.name(), user.name(), message.text(), ok);
            if (ok) {
                sent++;
            }
        }
        return new SendReport(sent, users.size());
    }
}
