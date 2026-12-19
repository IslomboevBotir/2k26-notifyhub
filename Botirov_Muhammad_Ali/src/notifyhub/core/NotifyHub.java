package notifyhub.core;

import java.util.List;

import notifyhub.channels.Channel;
import notifyhub.channels.ChannelFactory;
import notifyhub.history.NotificationHistory;
import notifyhub.locales.LocaleFactory;
import notifyhub.messages.Extra;
import notifyhub.messages.Message;
import notifyhub.messages.TextMessage;
import notifyhub.notifications.AlertNotification;
import notifyhub.notifications.Notification;
import notifyhub.notifications.PromoNotification;
import notifyhub.notifications.ReminderNotification;
import notifyhub.notifications.SendReport;
import notifyhub.recipients.Recipient;
import notifyhub.recipients.RecipientDirectory;

// Facade: the menu talks only to this class, never to channels, locales or decorators.
public class NotifyHub {
    private final RecipientDirectory directory = new RecipientDirectory();
    private final MailingTemplates templates = new MailingTemplates(directory);
    private final NotificationHistory history = NotificationHistory.getInstance();

    public SendReport send(Mailing mailing) {
        Channel channel = ChannelFactory.create(mailing.channel());
        Notification notification = notification(mailing, channel);
        LocaleFactory locale = LocaleFactory.of(mailing.locale());

        Message message = new TextMessage(notification.template(locale).render(mailing.text()));
        for (Extra extra : mailing.extras()) {
            message = extra.apply(message);
        }
        return notification.send(mailing.recipient(), message);
    }

    public Recipient findRecipient(String name) {
        return directory.find(name);
    }

    public String recipientNames() {
        return directory.names();
    }

    public List<String> templateNames() {
        return templates.names();
    }

    public Mailing copyTemplate(String name) {
        return templates.copy(name);
    }

    public String showHistory() {
        return history.history();
    }

    public String showStats() {
        return history.stats();
    }

    private Notification notification(Mailing mailing, Channel channel) {
        return switch (mailing.type()) {
            case ALERT -> new AlertNotification(channel);
            case REMINDER -> new ReminderNotification(channel);
            case PROMO -> new PromoNotification(channel);
        };
    }
}
