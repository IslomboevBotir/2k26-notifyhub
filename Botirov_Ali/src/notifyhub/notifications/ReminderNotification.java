package notifyhub.notifications;

import notifyhub.channels.Channel;
import notifyhub.locales.LocaleFactory;
import notifyhub.locales.MessageTemplate;

public class ReminderNotification extends Notification {
    public ReminderNotification(Channel channel) {
        super(channel);
    }

    @Override
    public NotificationType type() {
        return NotificationType.REMINDER;
    }

    @Override
    public MessageTemplate template(LocaleFactory locale) {
        return locale.createReminderTemplate();
    }
}
