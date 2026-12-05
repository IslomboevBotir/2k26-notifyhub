
package channels;

public interface Channel {

    boolean send(String recipient, String text);

    String getChannelName();
}
