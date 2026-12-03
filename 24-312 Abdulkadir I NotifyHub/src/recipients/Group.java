
package recipients;

import java.util.Collections;
import java.util.ArrayList;
import java.util.List;


public class Group implements Recipient {

    private final String name;
    private final List<Recipient> recipients = new ArrayList<>();

    public Group(String name) {
        this.name = name;
    }

    public void add(Recipient recipient) {
        recipients.add(recipient);
    }

    public void remove(Recipient recipient) {
        recipients.remove(recipient);
    }

    @Override
    public void receive(String message) {
        for (Recipient recipient : recipients) {
            recipient.receive(message);
        }
    }

    public List<Recipient> getRecipients() {
        return Collections.unmodifiableList(recipients);
    }
    @Override
    public String getName() {
        return name;
    }
}
