package core;

import java.time.LocalDateTime;

public class NotificationRecord {

    private final String type;
    private final String channel;
    private final String recipient;
    private final String message;
    private final boolean successful;
    private final LocalDateTime timestamp;

    public NotificationRecord(String type, String channel,
                              String recipient, String message,
                              boolean successful) {
        this.type = type;
        this.channel = channel;
        this.recipient = recipient;
        this.message = message;
        this.successful = successful;
        this.timestamp = LocalDateTime.now();
    }

    public String getType() {
        return type;
    }

    public String getChannel() {
        return channel;
    }

    public String getRecipient() {
        return recipient;
    }

    public String getMessage() {
        return message;
    }

    public boolean isSuccessful() {
        return successful;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }
}
