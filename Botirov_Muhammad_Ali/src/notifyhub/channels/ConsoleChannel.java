package notifyhub.channels;

import notifyhub.notifications.NotificationType;
import notifyhub.recipients.User;

public class ConsoleChannel implements Channel {
    @Override
    public String name() {
        return "console";
    }

    @Override
    public boolean send(User recipient, String text, NotificationType type) {
        System.out.println("[Console → " + recipient.name() + "] " + text);
        return true;
    }
}
