package notifyhub.notifications;

import notifyhub.channels.Channel;
import notifyhub.locales.LocaleFactory;
import notifyhub.locales.MessageTemplate;

public class AlertNotification extends Notification {
    public AlertNotification(Channel channel) {
        super(channel);
    }

    @Override
    public NotificationType type() {
        return NotificationType.ALERT;
    }

    @Override
    public MessageTemplate template(LocaleFactory locale) {
        return locale.createAlertTemplate();
    }
}
