
package notifications;

import channels.Channel;

public class ReminderNotification extends Notification {

    public ReminderNotification(Channel channel) {
        super(channel);
    }

    @Override
    public String getType() {
        return "reminder";
    }

    @Override
    public String createMessage(String message) {
        return "🔔 REMINDER: " + message;
    }
}
