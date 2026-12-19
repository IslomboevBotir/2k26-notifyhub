package notifyhub.messages;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class TimestampDecorator extends MessageDecorator {
    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm");

    public TimestampDecorator(Message inner) {
        super(inner);
    }

    @Override
    public String text() {
        return inner.text() + " [" + LocalDateTime.now().format(FORMAT) + "]";
    }
}
