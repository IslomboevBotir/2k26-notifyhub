
package notifications;

import channels.Channel;

public abstract class Notification {

    protected Channel channel;

    public Notification(Channel channel) {
        this.channel = channel;
    }

    public abstract String getType();

    public abstract String createMessage(String message);

    public boolean send(String recipient, String message) {
        String formattedMessage = createMessage(message);
        return channel.send(recipient, formattedMessage);
    }
    public boolean sendFormatted(String recipient, String text) {
        return channel.send(recipient, text);
    }

    public String getChannelName() {
        return channel.getChannelName();
    }
}
