
package locales;

public class EnFactory implements LocaleFactory {

    @Override
    public AlertTemplate createAlertTemplate() {
        return message -> "ALERT: " + message;
    }

    @Override
    public ReminderTemplate createReminderTemplate() {
        return message -> "REMINDER: " + message;
    }

    @Override
    public PromoTemplate createPromoTemplate() {
        return message -> "PROMOTION: " + message;
    }
}
