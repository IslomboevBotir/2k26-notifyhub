package core;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Singleton Pattern: dastur davomida faqat bitta History obyekti ishlatiladi.
public class NotificationHistory {

    private static final NotificationHistory INSTANCE =
            new NotificationHistory();

    private final List<NotificationRecord> records = new ArrayList<>();

    private NotificationHistory() {
    }

    public static NotificationHistory getInstance() {
        return INSTANCE;
    }

    public void addRecord(NotificationRecord record) {
        records.add(record);
    }

    public void showHistory() {
        System.out.println("\n========= NOTIFICATION HISTORY =========");

        if (records.isEmpty()) {
            System.out.println("Tarix hozircha bo'sh.");
            return;
        }

        for (NotificationRecord record : records) {
            System.out.println(
                    record.getTimestamp() +
                            " | " + record.getType() +
                            " | " + record.getChannel() +
                            " | " + record.getRecipient() +
                            " | " + (record.isSuccessful() ? "SUCCESS" : "FAILED")
            );

            System.out.println("Message: " + record.getMessage());
        }
    }

    public void showStats() {
        Map<String, Integer> channelStats = new HashMap<>();
        Map<String, Integer> typeStats = new HashMap<>();

        int failures = 0;

        for (NotificationRecord record : records) {

            channelStats.merge(record.getChannel(), 1, Integer::sum);
            typeStats.merge(record.getType(), 1, Integer::sum);

            if (!record.isSuccessful()) {
                failures++;
            }
        }

        System.out.println("\n========= STATISTICS =========");
        System.out.println("Jami yuborish urinishlari: " + records.size());

        System.out.println("\nKanallar:");
        channelStats.forEach((key, value) ->
                System.out.println(key + ": " + value));

        System.out.println("\nBildirishnoma turlari:");
        typeStats.forEach((key, value) ->
                System.out.println(key + ": " + value));

        System.out.println("\nXatolar: " + failures);
    }
}
