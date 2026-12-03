
package channels;

public class ConsoleChannel implements Channel {

    @Override
    public boolean send(String recipient, String text) {
        System.out.println("[CONSOLE → " + recipient + "] " + text);
        return true;
    }

    @Override
    public String getChannelName() {
        return "console";
    }
}
