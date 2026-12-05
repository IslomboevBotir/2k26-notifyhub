package decorators;

public class SignatureDecorator extends MessageDecorator {

    public SignatureDecorator(Message message) {
        super(message);
    }

    @Override
    public String getText() {
        return message.getText() + " — NotifyHub jamoasi";
    }
}
