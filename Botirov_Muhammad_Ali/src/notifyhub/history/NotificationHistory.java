package notifyhub.history;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import notifyhub.notifications.NotificationType;

// Singleton: one shared history for the whole program.
public final class NotificationHistory {
    private static final NotificationHistory INSTANCE = new NotificationHistory();
    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("dd.MM HH:mm:ss");
    private static final List<String> CHANNELS = List.of("console", "file", "telegram", "sms");

    private final List<HistoryEntry> entries = new ArrayList<>();

    private NotificationHistory() {
    }

    public static NotificationHistory getInstance() {
        return INSTANCE;
    }

    public void record(NotificationType type, String channel, String recipient, String text, boolean success) {
        entries.add(new HistoryEntry(LocalDateTime.now(), type, channel, recipient, text, success));
    }

    public List<HistoryEntry> entries() {
        return List.copyOf(entries);
    }

    public String history() {
        if (entries.isEmpty()) {
            return "History is empty";
        }
        return entries.stream()
                .map(e -> "%s %s %-8s %-7s → %s: %s".formatted(
                        e.time().format(FORMAT),
                        e.success() ? "✅" : "❌",
                        e.channel(),
                        e.type().label(),
                        e.recipient(),
                        e.text()))
                .collect(Collectors.joining(System.lineSeparator()));
    }

    public String stats() {
        long sent = entries.stream().filter(HistoryEntry::success).count();
        return """
                Total sent: %d
                  %s
                  %s
                  Errors: %d""".formatted(
                sent,
                countBy(CHANNELS, HistoryEntry::channel),
                countBy(List.of(NotificationType.values()).stream().map(NotificationType::label).toList(),
                        e -> e.type().label()),
                entries.size() - sent);
    }

    private String countBy(List<String> keys, Function<HistoryEntry, String> key) {
        Map<String, Long> counts = new LinkedHashMap<>();
        keys.forEach(k -> counts.put(k, 0L));
        entries.stream().filter(HistoryEntry::success).forEach(e -> counts.merge(key.apply(e), 1L, Long::sum));
        return counts.entrySet().stream()
                .map(c -> c.getKey() + ": " + c.getValue())
                .collect(Collectors.joining(" | "));
    }
}
