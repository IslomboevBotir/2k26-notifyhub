
from abc import ABC, abstractmethod


# Barcha shablonlar uchun umumiy interfeys
class NotificationTemplate(ABC):

    @abstractmethod
    def render(self, message):
        pass


# =========================
# UZBEK TEMPLATES
# =========================

class UzAlertTemplate(NotificationTemplate):
    def render(self, message):
        return f"⚠️ DIQQAT: {message}"


class UzReminderTemplate(NotificationTemplate):
    def render(self, message):
        return f"🔔 ESLATMA: {message}"


class UzPromoTemplate(NotificationTemplate):
    def render(self, message):
        return f"🎉 AKSIYA: {message}"


# =========================
# RUSSIAN TEMPLATES
# =========================

class RuAlertTemplate(NotificationTemplate):
    def render(self, message):
        return f"⚠️ ВНИМАНИЕ: {message}"


class RuReminderTemplate(NotificationTemplate):
    def render(self, message):
        return f"🔔 НАПОМИНАНИЕ: {message}"


class RuPromoTemplate(NotificationTemplate):
    def render(self, message):
        return f"🎉 АКЦИЯ: {message}"


# =========================
# ENGLISH TEMPLATES
# =========================

class EnAlertTemplate(NotificationTemplate):
    def render(self, message):
        return f"⚠️ ALERT: {message}"


class EnReminderTemplate(NotificationTemplate):
    def render(self, message):
        return f"🔔 REMINDER: {message}"


class EnPromoTemplate(NotificationTemplate):
    def render(self, message):
        return f"🎉 PROMOTION: {message}"


# =========================
# ABSTRACT FACTORY
# =========================

class LocaleFactory(ABC):
    """
    Abstract Factory:
    Har bir til uchun mos shablonlar oilasini yaratadi.
    """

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


def get_locale_factory(locale):

    factories = {
        "uz": UzFactory,
        "ru": RuFactory,
        "en": EnFactory
    }

    factory_class = factories.get(locale.lower())

    if factory_class is None:
        raise ValueError("Noto'g'ri til tanlandi!")

    return factory_class()
