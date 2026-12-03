package notifyhub.core;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import notifyhub.recipients.RecipientDirectory;

public class MailingTemplates {
    private final Map<String, Mailing> templates = new LinkedHashMap<>();

    public MailingTemplates(RecipientDirectory directory) {
        templates.put("Weekly reminder", new NotificationBuilder()
                .type("reminder").locale("uz").channel("telegram")
                .to(directory.find("3-kurs"))
                .text("Haftalik hisobotni juma kuni topshiring")
                .withSignature()
                .build());
        templates.put("Server alert", new NotificationBuilder()
                .type("alert").locale("en").channel("sms")
                .to(directory.find("301"))
                .text("Server is down")
                .urgent().withTimestamp()
                .build());
        templates.put("Black Friday promo", new NotificationBuilder()
                .type("promo").locale("ru").channel("console")
                .to(directory.find("3-kurs"))
                .text("Скидка 50% на все курсы")
                .withSignature()
                .build());
    }

    public List<String> names() {
        return List.copyOf(templates.keySet());
    }

    public Mailing copy(String name) {
        Mailing template = templates.get(name);
        if (template == null) {
            throw new IllegalArgumentException("Unknown template: " + name);
        }
        return template.clone();
    }
}
