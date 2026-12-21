package notifyhub.recipients;

import java.util.List;

// Composite: a User and a Group are both recipients; a group expands into all its users.
public interface Recipient {
    String name();

    List<User> users();
}
