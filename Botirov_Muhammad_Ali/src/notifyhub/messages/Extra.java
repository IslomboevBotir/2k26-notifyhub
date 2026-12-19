package notifyhub.messages;

import java.util.function.UnaryOperator;

public enum Extra {
    TIMESTAMP(TimestampDecorator::new),
    SIGNATURE(SignatureDecorator::new),
    ENCRYPT(EncryptDecorator::new),
    URGENT(UrgentDecorator::new);

    private final UnaryOperator<Message> wrapper;

    Extra(UnaryOperator<Message> wrapper) {
        this.wrapper = wrapper;
    }

    public Message apply(Message message) {
        return wrapper.apply(message);
    }

    public static Extra of(String name) {
        try {
            return valueOf(name.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unknown extra: " + name);
        }
    }
}
