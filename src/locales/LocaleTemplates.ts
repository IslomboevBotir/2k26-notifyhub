export interface Template {
    render(text: string): string;
}

export class UzAlertTemplate implements Template {
    render(text: string): string {
        return `⚠️ DIQQAT: ${text}`;
    }
}

export class UzReminderTemplate implements Template {
    render(text: string): string {
        return `⏰ Eslatma: ${text}`;
    }
}

export class UzPromoTemplate implements Template {
    render(text: string): string {
        return `🎉 Aksiya: ${text}`;
    }
}

export class RuAlertTemplate implements Template {
    render(text: string): string {
        return `⚠️ ВНИМАНИЕ: ${text}`;
    }
}

export class RuReminderTemplate implements Template {
    render(text: string): string {
        return `⏰ Напоминание: ${text}`;
    }
}

export class RuPromoTemplate implements Template {
    render(text: string): string {
        return `🎉 Акция: ${text}`;
    }
}

export class EnAlertTemplate implements Template {
    render(text: string): string {
        return `⚠️ ALERT: ${text}`;
    }
}

export class EnReminderTemplate implements Template {
    render(text: string): string {
        return `⏰ Reminder: ${text}`;
    }
}

export class EnPromoTemplate implements Template {
    render(text: string): string {
        return `🎉 Promo: ${text}`;
    }
}
