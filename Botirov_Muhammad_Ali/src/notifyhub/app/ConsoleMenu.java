package notifyhub.app;

import java.util.List;
import java.util.Scanner;

import notifyhub.core.Mailing;
import notifyhub.core.NotificationBuilder;
import notifyhub.core.NotifyHub;
import notifyhub.messages.Extra;
import notifyhub.notifications.SendReport;

public class ConsoleMenu {
    private static final String MENU = """

            ========= NotifyHub =========
            1. Send notification
            2. History
            3. Statistics
            4. Mailing templates
            0. Exit""";

    private final NotifyHub hub;
    private final Scanner in;

    public ConsoleMenu(NotifyHub hub, Scanner in) {
        this.hub = hub;
        this.in = in;
    }

    public void run() {
        while (true) {
            clear();
            System.out.println(MENU);
            String choice = ask(">");
            try {
                switch (choice) {
                    case "1" -> sendNew();
                    case "2" -> page(hub.showHistory());
                    case "3" -> page(hub.showStats());
                    case "4" -> sendFromTemplate();
                    case "0" -> {
                        return;
                    }
                    default -> page("Unknown option");
                }
            } catch (IllegalArgumentException | IllegalStateException e) {
                page("⛔ " + e.getMessage());
            }
        }
    }

    private void sendNew() {
        clear();
        NotificationBuilder builder = new NotificationBuilder()
                .type(ask("Type (alert / reminder / promo):"))
                .locale(ask("Language (uz / ru / en):"))
                .channel(ask("Channel (console / file / telegram / sms):"))
                .to(hub.findRecipient(ask("Recipient (" + hub.recipientNames() + "):")))
                .text(ask("Text:"));

        String extras = ask("Extras (timestamp, signature, encrypt, urgent):");
        for (String extra : extras.split(",")) {
            if (!extra.isBlank()) {
                builder.with(Extra.of(extra));
            }
        }
        send(builder.build());
    }

    private void sendFromTemplate() {
        clear();
        List<String> names = hub.templateNames();
        for (int i = 0; i < names.size(); i++) {
            System.out.println((i + 1) + ". " + names.get(i));
        }
        int index = Integer.parseInt(ask("Template number:")) - 1;
        if (index < 0 || index >= names.size()) {
            throw new IllegalArgumentException("Unknown template number");
        }

        Mailing mailing = hub.copyTemplate(names.get(index));
        clear();
        System.out.println("Template: " + mailing);

        String text = ask("New text (Enter to keep):");
        if (!text.isBlank()) {
            mailing.text(text);
        }
        String recipient = ask("New recipient (Enter to keep):");
        if (!recipient.isBlank()) {
            mailing.recipient(hub.findRecipient(recipient));
        }
        send(mailing);
    }

    private void send(Mailing mailing) {
        clear();
        SendReport report = hub.send(mailing);
        System.out.println("✅ Sent: " + report.sent() + " of " + report.total());
        ask("Enter");
    }

    private void page(String text) {
        clear();
        System.out.println(text);
        ask("Enter");
    }

    // Clears the screen with ANSI escape codes (works in Windows Terminal, macOS and Linux terminals).
    private void clear() {
        System.out.print("\033[H\033[2J");
        System.out.flush();
    }

    private String ask(String prompt) {
        System.out.print(prompt + " ");
        return in.hasNextLine() ? in.nextLine().trim() : "0";
    }
}
