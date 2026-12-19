package notifyhub.locales;

// Abstract Factory: each language creates its own family of templates, so languages never mix.
public interface LocaleFactory {
    MessageTemplate createAlertTemplate();

    MessageTemplate createReminderTemplate();

    MessageTemplate createPromoTemplate();

    static LocaleFactory of(String code) {
        return switch (code.trim().toLowerCase()) {
            case "uz" -> new UzFactory();
            case "ru" -> new RuFactory();
            case "en" -> new EnFactory();
            default -> throw new IllegalArgumentException("Unknown language: " + code);
        };
    }
}
