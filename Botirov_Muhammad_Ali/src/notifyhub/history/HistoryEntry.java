package notifyhub.history;

import java.time.LocalDateTime;

import notifyhub.notifications.NotificationType;

public record HistoryEntry(
        LocalDateTime time,
        NotificationType type,
        String channel,
        String recipient,
        String text,
        boolean success) {
}
