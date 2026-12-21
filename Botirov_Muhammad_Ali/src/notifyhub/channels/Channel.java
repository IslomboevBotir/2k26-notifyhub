package notifyhub.channels;

import notifyhub.notifications.NotificationType;
import notifyhub.recipients.User;

// Bridge (implementation side): how a message is delivered. Notification types hold a Channel,
// so a new channel is added here without touching any notification class.
public interface Channel {
    String name();

    boolean send(User recipient, String text, NotificationType type);
}
