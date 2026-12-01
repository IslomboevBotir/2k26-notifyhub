
package notifications;

import channels.Channel;

public class AlertNotification extends Notification {

    public AlertNotification(Channel channel) {
        super(channel);
    }

    @Override
    public String getType() {
        return "alert";
    }

    @Override
    public String createMessage(String message) {
        return "⚠️ ALERT: " + message;
    }
}
