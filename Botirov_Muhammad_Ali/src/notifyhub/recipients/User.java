package notifyhub.recipients;

import java.util.List;

public record User(String name, String phone, String telegram) implements Recipient {
    @Override
    public List<User> users() {
        return List.of(this);
    }
}
