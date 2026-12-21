package notifyhub.recipients;

import java.util.LinkedHashMap;
import java.util.Map;

public class RecipientDirectory {
    private final Map<String, Recipient> recipients = new LinkedHashMap<>();

    public RecipientDirectory() {
        User ali = new User("Ali", "+998901112233", "@ali");
        User madina = new User("Madina", "+998907778899", "@madina");
        User jasur = new User("Jasur", "+998935554411", null);
        User dilnoza = new User("Dilnoza", "+99890", "@dilnoza");

        Group group301 = new Group("301").add(ali).add(madina);
        Group group302 = new Group("302").add(jasur).add(dilnoza);
        Group thirdYear = new Group("3-kurs").add(group301).add(group302);

        for (Recipient recipient : new Recipient[] { ali, madina, jasur, dilnoza, group301, group302, thirdYear }) {
            recipients.put(recipient.name().toLowerCase(), recipient);
        }
    }

    public Recipient find(String name) {
        Recipient recipient = recipients.get(name.trim().toLowerCase());
        if (recipient == null) {
            throw new IllegalArgumentException("Unknown recipient: " + name);
        }
        return recipient;
    }

    public String names() {
        return String.join(", ", recipients.values().stream().map(Recipient::name).toList());
    }
}
