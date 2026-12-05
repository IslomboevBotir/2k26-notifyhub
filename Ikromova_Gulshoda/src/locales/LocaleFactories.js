// Abstract Factory Pattern
// Фабрики создают семейства шаблонов для разных языков.
class Template {
    constructor(prefix) {
        this.prefix = prefix
    }
    render(text) {
        return `${this.prefix}: ${text}`
    }
}
// Русские шаблоны
class RuAlertTemplate extends Template {
    constructor() {
        super(" ВНИМАНИЕ")
    }
}
class RuReminderTemplate extends Template {
    constructor() {
        super("НАПОМИНАНИЕ")
    }
}
class RuPromoTemplate extends Template {
    constructor() {
        super(" РЕКЛАМА")
    }
}
// Узбекские шаблоны
class UzAlertTemplate extends Template {
    constructor() {
        super("DIQQAT")
    }
}
class UzReminderTemplate extends Template {
    constructor() {
        super("ESLATMA")
    }
}
class UzPromoTemplate extends Template {
    constructor() {
        super("REKLAMA")
    }
}
// Английские шаблоны
class EnAlertTemplate extends Template {
    constructor() {
        super("ALERT")
    }
}
class EnReminderTemplate extends Template {
    constructor() {
        super("REMINDER")
    }
}
class EnPromoTemplate extends Template {
    constructor() {
        super("PROMOTION")
    }
}
// Русская фабрика
class RuFactory {
    create_alert_template() {
        return new RuAlertTemplate()
    }
    create_reminder_template() {
        return new RuReminderTemplate()
    }
    create_promo_template() {
        return new RuPromoTemplate()
    }
}
// Узбекская фабрика
class UzFactory {
    create_alert_template() {
        return new UzAlertTemplate()
    }
    create_reminder_template() {
        return new UzReminderTemplate()
    }
    create_promo_template() {
        return new UzPromoTemplate()
    }
}
// Английская фабрика
class EnFactory {
    create_alert_template() {
        return new EnAlertTemplate()
    }
    create_reminder_template() {
        return new EnReminderTemplate()
    }
    create_promo_template() {
        return new EnPromoTemplate()
    }
}
function getLocaleFactory(locale) {
    if (locale === "ru") return new RuFactory()
    if (locale === "uz") return new UzFactory()
    if (locale === "en") return new EnFactory()
    throw new Error("Unknown language");
}
module.exports={RuFactory, UzFactory,EnFactory,getLocaleFactory}
