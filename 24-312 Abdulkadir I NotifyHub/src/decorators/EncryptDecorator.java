package decorators;

import java.util.Base64;
import java.nio.charset.StandardCharsets;

public class EncryptDecorator extends MessageDecorator {

    public EncryptDecorator(Message message) {
        super(message);
    }

    @Override
    public String getText() {
        String original = message.getText();

        return Base64.getEncoder().encodeToString(
                original.getBytes(StandardCharsets.UTF_8)
        );
    }
}
