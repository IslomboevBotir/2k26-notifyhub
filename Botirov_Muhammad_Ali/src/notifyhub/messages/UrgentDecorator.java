package notifyhub.messages;

public class UrgentDecorator extends MessageDecorator {
    public UrgentDecorator(Message inner) {
        super(inner);
    }

    @Override
    public String text() {
        return "🔴 " + inner.text().toUpperCase();
    }
}
