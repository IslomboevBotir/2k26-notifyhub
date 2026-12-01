
package locales;

public class RuFactory implements LocaleFactory {

    @Override
    public AlertTemplate createAlertTemplate() {
        return message -> " ВНИМАНИЕ: " + message;
    }

    @Override
    public ReminderTemplate createReminderTemplate() {
        return message -> " НАПОМИНАНИЕ: " + message;
    }

    @Override
    public PromoTemplate createPromoTemplate() {
        return message -> " АКЦИЯ: " + message;
    }
}
