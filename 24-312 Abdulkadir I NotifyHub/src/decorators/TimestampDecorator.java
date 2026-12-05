package decorators;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class TimestampDecorator extends MessageDecorator {

    public TimestampDecorator(Message message) {
        super(message);
    }

    @Override
    public String getText() {
        String timestamp = LocalDateTime.now().format(
                DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm")
        );

        return message.getText() + " [" + timestamp + "]";
    }
}
