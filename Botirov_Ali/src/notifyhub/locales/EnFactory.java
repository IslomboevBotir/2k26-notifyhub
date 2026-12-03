package notifyhub.locales;

public class EnFactory implements LocaleFactory {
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
            return "⚠️ ATTENTION: " + text;
        }
    }

    static class ReminderTemplate implements MessageTemplate {
        @Override
        public String render(String text) {
            return "Reminder: " + text;
        }
    }

    static class PromoTemplate implements MessageTemplate {
        @Override
        public String render(String text) {
            return "🎁 Promo: " + text;
        }
    }
}
