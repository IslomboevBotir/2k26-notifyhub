package notifyhub.notifications;

public enum NotificationType {
    ALERT,
    REMINDER,
    PROMO;

    public static NotificationType of(String name) {
        try {
            return valueOf(name.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unknown type: " + name);
        }
    }

    public String label() {
        return name().toLowerCase();
    }
}
