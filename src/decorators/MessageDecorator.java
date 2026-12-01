package decorators;

// Decorator Pattern: boshqa decoratorlar uchun asosiy oram.
public abstract class MessageDecorator implements Message {

    protected Message message;

    public MessageDecorator(Message message) {
        this.message = message;
    }

    @Override
    public String getText() {
        return message.getText();
    }
}
