package notifyhub.channels;

import notifyhub.notifications.NotificationType;
import notifyhub.recipients.User;

public interface Channel {
    String name();

    boolean send(User recipient, String text, NotificationType type);
}
