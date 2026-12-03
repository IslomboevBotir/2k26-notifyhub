package decorators;

public class UrgentDecorator extends MessageDecorator {

    public UrgentDecorator(Message message) {
        super(message);
    }

    @Override
    public String getText() {
        return "🔴 URGENT: " + message.getText().toUpperCase();
    }
}
