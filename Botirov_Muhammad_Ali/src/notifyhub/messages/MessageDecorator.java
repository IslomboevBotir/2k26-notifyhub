package notifyhub.messages;

// Decorator: wraps a message to add one extra step; wrappers stack in any order.
public abstract class MessageDecorator implements Message {
    protected final Message inner;

    protected MessageDecorator(Message inner) {
        this.inner = inner;
    }
}
