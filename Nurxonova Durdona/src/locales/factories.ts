interface Template {
    render(text: string): string;
}

class UzAlertTemplate implements Template {
    render(text: string): string {
        return `⚠️ DIQQAT: ${text}`;
    }
}

class UzReminderTemplate implements Template {
    render(text: string): string {
        return `Eslatma: ${text}`;
    }
}

class UzPromoTemplate implements Template {
    render(text: string): string {
        return `Reklama: ${text}`;
    }
}

class RuAlertTemplate implements Template {
    render(text: string): string {
        return `⚠️ ВНИМАНИЕ: ${text}`;
    }
}

class RuReminderTemplate implements Template {
    render(text: string): string {
        return `Напоминание: ${text}`;
    }
}

class RuPromoTemplate implements Template {
    render(text: string): string {
        return `Реклама: ${text}`;
    }
}

class EnAlertTemplate implements Template {
    render(text: string): string {
        return `⚠️ ALERT: ${text}`;
    }
}

class EnReminderTemplate implements Template {
    render(text: string): string {
        return `Reminder: ${text}`;
    }
}

class EnPromoTemplate implements Template {
    render(text: string): string {
        return `Promotion: ${text}`;
    }
}

// Abstract Factory: har bir til uchun shablonlar oilasini yaratadi
export interface LocaleFactory {
    createAlertTemplate(): Template;
    createReminderTemplate(): Template;
    createPromoTemplate(): Template;
}

export class UzFactory implements LocaleFactory {
    createAlertTemplate(): Template {
        return new UzAlertTemplate();
    }

    createReminderTemplate(): Template {
        return new UzReminderTemplate();
    }

    createPromoTemplate(): Template {
        return new UzPromoTemplate();
    }
}

export class RuFactory implements LocaleFactory {
    createAlertTemplate(): Template {
        return new RuAlertTemplate();
    }

    createReminderTemplate(): Template {
        return new RuReminderTemplate();
    }

    createPromoTemplate(): Template {
        return new RuPromoTemplate();
    }
}

export class EnFactory implements LocaleFactory {
    createAlertTemplate(): Template {
        return new EnAlertTemplate();
    }

    createReminderTemplate(): Template {
        return new EnReminderTemplate();
    }

    createPromoTemplate(): Template {
        return new EnPromoTemplate();
    }
}