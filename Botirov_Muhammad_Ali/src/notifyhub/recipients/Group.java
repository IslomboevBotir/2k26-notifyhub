package notifyhub.recipients;

import java.util.ArrayList;
import java.util.List;

public class Group implements Recipient {
    private final String name;
    private final List<Recipient> members = new ArrayList<>();

    public Group(String name) {
        this.name = name;
    }

    public Group add(Recipient member) {
        members.add(member);
        return this;
    }

    @Override
    public String name() {
        return name;
    }

    @Override
    public List<User> users() {
        List<User> users = new ArrayList<>();
        for (Recipient member : members) {
            users.addAll(member.users());
        }
        return users;
    }
}
