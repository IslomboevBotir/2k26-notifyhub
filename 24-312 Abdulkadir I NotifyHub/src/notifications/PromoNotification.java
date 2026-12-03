
package notifications;

import channels.Channel;

public class PromoNotification extends Notification {

    public PromoNotification(Channel channel) {
        super(channel);
    }

    @Override
    public String getType() {
        return "promo";
    }

    @Override
    public String createMessage(String message) {
        return "🎁 PROMOTION: " + message;
    }
}
