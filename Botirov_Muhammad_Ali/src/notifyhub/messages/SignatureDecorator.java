package notifyhub.messages;

public class SignatureDecorator extends MessageDecorator {
    public SignatureDecorator(Message inner) {
        super(inner);
    }

    @Override
    public String text() {
        return inner.text() + " — NotifyHub";
    }
}
