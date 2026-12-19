package notifyhub.channels;

import notifyhub.notifications.NotificationType;
import notifyhub.recipients.User;

public class TelegramChannel implements Channel {
    @Override
    public String name() {
        return "telegram";
    }

    @Override
    public boolean send(User recipient, String text, NotificationType type) {
        if (recipient.telegram() == null) {
            System.out.println("[Telegram] " + recipient.name() + " has no Telegram account");
            return false;
        }
        System.out.println("[Telegram → " + recipient.telegram() + "] " + text);
        return true;
    }
}
