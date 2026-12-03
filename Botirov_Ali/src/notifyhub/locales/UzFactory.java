package notifyhub.locales;

public class UzFactory implements LocaleFactory {
    @Override
    public MessageTemplate createAlertTemplate() {
        return new AlertTemplate();
    }

    @Override
    public MessageTemplate createReminderTemplate() {
        return new ReminderTemplate();
    }

    @Override
    public MessageTemplate createPromoTemplate() {
        return new PromoTemplate();
    }

    static class AlertTemplate implements MessageTemplate {
        @Override
        public String render(String text) {
            return "⚠️ DIQQAT: " + text;
        }
    }

    static class ReminderTemplate implements MessageTemplate {
        @Override
        public String render(String text) {
            return "Eslatma: " + text;
        }
    }

    static class PromoTemplate implements MessageTemplate {
        @Override
        public String render(String text) {
            return "🎁 Aksiya: " + text;
        }
    }
}
