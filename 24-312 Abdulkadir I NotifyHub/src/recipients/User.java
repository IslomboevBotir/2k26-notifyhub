
package recipients;

public class User implements Recipient {

    private final String name;
    private final String phone;

    public User(String name, String phone) {
        this.name = name;
        this.phone = phone;
    }

    @Override
    public void receive(String message) {
        System.out.println(
                "[USER: " + name + " | " + phone + "] " + message
        );
    }

    @Override
    public String getName() {
        return name;
    }

    public String getPhone() {
        return phone;
    }
}
