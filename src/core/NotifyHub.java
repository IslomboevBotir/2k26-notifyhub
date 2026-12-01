package core;

import channels.Channel;
import decorators.*;
import locales.*;
import notifications.Notification;
import recipients.Group;
import recipients.Recipient;
import recipients.User;

// Facade Pattern: ichki tizimlarni bitta sodda interfeys orqali boshqaradi.
public class NotifyHub {

    private final NotificationHistory history =
            NotificationHistory.getInstance();

    public int send(NotificationRequest request) {

        LocaleFactory factory = getLocaleFactory(request.getLocale());

        Notification notification = request.getNotification();

        String message = createLocalizedMessage(
                factory,
                notification,
                request.getText()
        );

        Message decoratedMessage = () -> message;

        if (request.hasTimestamp()) {
            decoratedMessage =
                    new TimestampDecorator(decoratedMessage);
        }

        if (request.hasSignature()) {
            decoratedMessage =
                    new SignatureDecorator(decoratedMessage);
        }

        if (request.hasEncrypt()) {
            decoratedMessage =
                    new EncryptDecorator(decoratedMessage);
        }

        if (request.hasUrgent()) {
            decoratedMessage =
                    new UrgentDecorator(decoratedMessage);
        }

        String finalMessage = decoratedMessage.getText();

        int successful = deliver(
                request.getRecipient(),
                notification,
                finalMessage
        );

        return successful;
    }

    private LocaleFactory getLocaleFactory(String locale) {

        switch (locale) {
            case "uz":
                return new UzFactory();

            case "ru":
                return new RuFactory();

            case "en":
                return new EnFactory();

            default:
                throw new IllegalArgumentException("Noto'g'ri til!");
        }
    }

    private String createLocalizedMessage(
            LocaleFactory factory,
            Notification notification,
            String text) {

        switch (notification.getType()) {

            case "alert":
                return factory.createAlertTemplate().render(text);

            case "reminder":
                return factory.createReminderTemplate().render(text);

            case "promo":
                return factory.createPromoTemplate().render(text);

            default:
                throw new IllegalArgumentException("Noma'lum tur!");
        }
    }

    private int deliver(
            Recipient recipient,
            Notification notification,
            String message) {

        if (recipient instanceof User) {

            User user = (User) recipient;

            boolean success = notification.sendFormatted(
                    user.getPhone(),
                    message
            );

            history.addRecord(
                    new NotificationRecord(
                            notification.getType(),
                            notification.getChannelName(),
                            user.getName(),
                            message,
                            success
                    )
            );

            return success ? 1 : 0;
        }

        if (recipient instanceof Group) {

            Group group = (Group) recipient;

            int successful = 0;

            for (Recipient member : group.getRecipients()) {
                successful += deliver(member, notification, message);
            }

            return successful;
        }

        return 0;
    }

    public void showHistory() {
        history.showHistory();
    }

    public void showStats() {
        history.showStats();
    }
}
