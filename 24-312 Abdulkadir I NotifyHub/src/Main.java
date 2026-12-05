
import channels.*;
import core.*;
import recipients.*;

import java.util.Scanner;

public class Main {

    private static final Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {

        NotifyHub hub = new NotifyHub();

        while (true) {

            System.out.println("\n========= NOTIFYHUB =========");
            System.out.println("1. Bildirishnoma yuborish");
            System.out.println("2. Tarixni ko'rish");
            System.out.println("3. Statistikani ko'rish");
            System.out.println("0. Chiqish");
            System.out.print("Tanlang: ");

            String choice = scanner.nextLine();

            switch (choice) {

                case "1":
                    sendNotification(hub);
                    break;

                case "2":
                    hub.showHistory();
                    break;

                case "3":
                    hub.showStats();
                    break;

                case "0":
                    System.out.println("NotifyHub yopildi. Xayr!");
                    return;

                default:
                    System.out.println("Noto'g'ri tanlov!");
            }
        }
    }

    private static void sendNotification(NotifyHub hub) {

        try {

            System.out.println("\n--- Bildirishnoma turi ---");
            System.out.println("1. Alert");
            System.out.println("2. Reminder");
            System.out.println("3. Promo");
            System.out.print("Tanlang: ");

            String typeChoice = scanner.nextLine();

            String type;

            switch (typeChoice) {
                case "1":
                    type = "alert";
                    break;
                case "2":
                    type = "reminder";
                    break;
                case "3":
                    type = "promo";
                    break;
                default:
                    System.out.println("Noto'g'ri tur!");
                    return;
            }

            System.out.println("\n--- Tilni tanlang ---");
            System.out.println("1. O'zbek");
            System.out.println("2. Rus");
            System.out.println("3. Ingliz");
            System.out.print("Tanlang: ");

            String localeChoice = scanner.nextLine();

            String locale;

            switch (localeChoice) {
                case "1":
                    locale = "uz";
                    break;
                case "2":
                    locale = "ru";
                    break;
                case "3":
                    locale = "en";
                    break;
                default:
                    System.out.println("Noto'g'ri til!");
                    return;
            }

            System.out.println("\n--- Yuborish kanali ---");
            System.out.println("1. Console");
            System.out.println("2. File");
            System.out.println("3. Telegram");
            System.out.println("4. SMS");
            System.out.print("Tanlang: ");

            String channelChoice = scanner.nextLine();

            Channel channel;

            switch (channelChoice) {

                case "1":
                    channel = new ConsoleChannel();
                    break;

                case "2":
                    channel = new channels.FileChannel();
                    break;

                case "3":
                    channel = new TelegramChannel();
                    break;

                case "4":
                    int priorityCode;

                    switch (type) {
                        case "alert":
                            priorityCode = 1;
                            break;
                        case "reminder":
                            priorityCode = 2;
                            break;
                        default:
                            priorityCode = 3;
                    }

                    channel = new SmsChannelAdapter(
                            new LegacySmsGateway(),
                            priorityCode
                    );
                    break;

                default:
                    System.out.println("Noto'g'ri kanal!");
                    return;
            }

            System.out.println("\n--- Qabul qiluvchi ---");
            System.out.println("1. Bitta foydalanuvchi");
            System.out.println("2. Guruh (3-kurs)");
            System.out.print("Tanlang: ");

            String recipientChoice = scanner.nextLine();

            Recipient recipient;

            if (recipientChoice.equals("1")) {

                System.out.print("Ism: ");
                String name = scanner.nextLine();

                System.out.print("Telefon raqam: ");
                String phone = scanner.nextLine();

                recipient = new User(name, phone);

            } else if (recipientChoice.equals("2")) {

                Group group = new Group("3-kurs");

                group.add(new User("Ali", "+998901112233"));
                group.add(new User("Vali", "+998907778899"));

                recipient = group;

            } else {
                System.out.println("Noto'g'ri qabul qiluvchi!");
                return;
            }

            System.out.print("\nXabar matni: ");
            String message = scanner.nextLine();

            if (message.isBlank()) {
                System.out.println("Xabar bo'sh bo'lmasligi kerak!");
                return;
            }

            System.out.println("\n--- Qo'shimchalar ---");
            System.out.println("1. Timestamp");
            System.out.println("2. Signature");
            System.out.println("3. Encrypt");
            System.out.println("4. Urgent");
            System.out.println("Bir nechta tanlash uchun: 1,2,3");
            System.out.print("Tanlang (yoki Enter): ");

            String extras = scanner.nextLine();

            NotificationBuilder builder = new NotificationBuilder()
                    .type(type)
                    .locale(locale)
                    .channel(channel)
                    .to(recipient)
                    .text(message);

            for (String extra : extras.split(",")) {

                switch (extra.trim()) {

                    case "1":
                        builder.withTimestamp();
                        break;

                    case "2":
                        builder.withSignature();
                        break;

                    case "3":
                        builder.withEncrypt();
                        break;

                    case "4":
                        builder.withUrgent();
                        break;
                }
            }

            NotificationRequest request = builder.build();

            int successful = hub.send(request);

            int total = countRecipients(recipient);

            System.out.println("\n========= NATIJA =========");
            System.out.println("Jami qabul qiluvchilar: " + total);
            System.out.println("Muvaffaqiyatli: " + successful);
            System.out.println("Muvaffaqiyatsiz: " + (total - successful));

        } catch (Exception e) {

            System.out.println("Xatolik: " + e.getMessage());
        }
    }

    private static int countRecipients(Recipient recipient) {

        if (recipient instanceof User) {
            return 1;
        }

        if (recipient instanceof Group) {

            Group group = (Group) recipient;

            int count = 0;

            for (Recipient member : group.getRecipients()) {
                count += countRecipients(member);
            }

            return count;
        }

        return 0;
    }
}
