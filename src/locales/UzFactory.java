package locales;

public class UzFactory implements LocaleFactory {

    @Override
    public AlertTemplate createAlertTemplate() {
        return message -> "DIQQAT: " + message;
    }

    @Override
    public ReminderTemplate createReminderTemplate() {
        return message -> "ESLATMA: " + message;
    }

    @Override
    public PromoTemplate createPromoTemplate() {
        return message -> "AKSIYA: " + message;
    }
}
