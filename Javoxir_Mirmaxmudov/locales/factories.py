from abc import ABC, abstractmethod


class Template(ABC):
    @abstractmethod
    def render(self, text):
        pass


class UzAlertTemplate(Template):
    def render(self, text):
        return "⚠️ DIQQAT: " + text


class UzReminderTemplate(Template):
    def render(self, text):
        return "Eslatma: " + text


class UzPromoTemplate(Template):
    def render(self, text):
        return "Aksiya: " + text


class RuAlertTemplate(Template):
    def render(self, text):
        return "⚠️ ВНИМАНИЕ: " + text


class RuReminderTemplate(Template):
    def render(self, text):
        return "Напоминание: " + text


class RuPromoTemplate(Template):
    def render(self, text):
        return "Акция: " + text


class EnAlertTemplate(Template):
    def render(self, text):
        return "⚠️ WARNING: " + text


class EnReminderTemplate(Template):
    def render(self, text):
        return "Reminder: " + text


class EnPromoTemplate(Template):
    def render(self, text):
        return "Promo: " + text


# Abstract Factory: har bir til uchun alohida fabrika, tillar aralashmaydi
class LocaleFactory(ABC):
    @abstractmethod
    def create_alert_template(self):
        pass

    @abstractmethod
    def create_reminder_template(self):
        pass

    @abstractmethod
    def create_promo_template(self):
        pass


class UzFactory(LocaleFactory):
    def create_alert_template(self):
        return UzAlertTemplate()

    def create_reminder_template(self):
        return UzReminderTemplate()

    def create_promo_template(self):
        return UzPromoTemplate()


class RuFactory(LocaleFactory):
    def create_alert_template(self):
        return RuAlertTemplate()

    def create_reminder_template(self):
        return RuReminderTemplate()

    def create_promo_template(self):
        return RuPromoTemplate()


class EnFactory(LocaleFactory):
    def create_alert_template(self):
        return EnAlertTemplate()

    def create_reminder_template(self):
        return EnReminderTemplate()

    def create_promo_template(self):
        return EnPromoTemplate()


def get_factory(locale):
    factories = {"uz": UzFactory, "ru": RuFactory, "en": EnFactory}
    if locale not in factories:
        raise ValueError("Noma'lum til: " + locale)
    return factories[locale]()
