
package channels;

public class TelegramChannel implements Channel {

    @Override
    public boolean send(String recipient, String text) {
        System.out.println("[TELEGRAM → " + recipient + "] " + text);
        return true;
    }

    @Override
    public String getChannelName() {
        return "telegram";
    }
}
