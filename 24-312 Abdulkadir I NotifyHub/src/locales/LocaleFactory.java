
package locales;

// Abstract Factory Pattern: bir tilga tegishli shablonlar oilasini yaratadi.
public interface LocaleFactory {

    AlertTemplate createAlertTemplate();

    ReminderTemplate createReminderTemplate();

    PromoTemplate createPromoTemplate();
}
