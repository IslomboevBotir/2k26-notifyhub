package notifyhub.notifications;

import notifyhub.channels.Channel;
import notifyhub.locales.LocaleFactory;
import notifyhub.locales.MessageTemplate;

public class PromoNotification extends Notification {
    public PromoNotification(Channel channel) {
        super(channel);
    }

    @Override
    public NotificationType type() {
        return NotificationType.PROMO;
    }

    @Override
    public MessageTemplate template(LocaleFactory locale) {
        return locale.createPromoTemplate();
    }
}
