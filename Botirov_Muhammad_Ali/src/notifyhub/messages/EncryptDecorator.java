package notifyhub.messages;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

public class EncryptDecorator extends MessageDecorator {
    public EncryptDecorator(Message inner) {
        super(inner);
    }

    @Override
    public String text() {
        byte[] bytes = inner.text().getBytes(StandardCharsets.UTF_8);
        return Base64.getEncoder().encodeToString(bytes);
    }
}
