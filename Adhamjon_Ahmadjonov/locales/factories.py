"""ABSTRACT FACTORY: tillar bo'yicha shablonlar oilasi.

Nima uchun: har bir til uchun 3 ta o'zaro mos shablon (alert/reminder/promo)
yaratiladi. Bitta fabrika tanlangach, boshqa til shabloni aralashib ketishi
mumkin emas. Factory Method yetarli emas, chunki bizga bitta mahsulot emas,
mahsulotlar OILASI kerak.
"""
from abc import ABC, abstractmethod


class Template(ABC):
    prefix = ""

    def render(self, text: str) -> str:
        return f"{self.prefix} {text}"


# ---- O'zbek ----
class UzAlertTemplate(Template):    prefix = "⚠️ DIQQAT:"
class UzReminderTemplate(Template): prefix = "⏰ Eslatma:"
class UzPromoTemplate(Template):    prefix = "🎁 Aksiya:"
# ---- Rus ----
class RuAlertTemplate(Template):    prefix = "⚠️ ВНИМАНИЕ:"
class RuReminderTemplate(Template): prefix = "⏰ Напоминание:"
class RuPromoTemplate(Template):    prefix = "🎁 Акция:"
# ---- Ingliz ----
class EnAlertTemplate(Template):    prefix = "⚠️ ATTENTION:"
class EnReminderTemplate(Template): prefix = "⏰ Reminder:"
class EnPromoTemplate(Template):    prefix = "🎁 Promo:"


class LocaleFactory(ABC):
    code = ""

    @abstractmethod
    def create_alert_template(self) -> Template: ...
    @abstractmethod
    def create_reminder_template(self) -> Template: ...
    @abstractmethod
    def create_promo_template(self) -> Template: ...


class UzFactory(LocaleFactory):
    code = "uz"
    def create_alert_template(self):    return UzAlertTemplate()
    def create_reminder_template(self): return UzReminderTemplate()
    def create_promo_template(self):    return UzPromoTemplate()


class RuFactory(LocaleFactory):
    code = "ru"
    def create_alert_template(self):    return RuAlertTemplate()
    def create_reminder_template(self): return RuReminderTemplate()
    def create_promo_template(self):    return RuPromoTemplate()


class EnFactory(LocaleFactory):
    code = "en"
    def create_alert_template(self):    return EnAlertTemplate()
    def create_reminder_template(self): return EnReminderTemplate()
    def create_promo_template(self):    return EnPromoTemplate()


def get_locale_factory(code: str) -> LocaleFactory:
    factories = {"uz": UzFactory, "ru": RuFactory, "en": EnFactory}
    try:
        return factories[code.lower().strip()]()
    except KeyError:
        raise ValueError(f"Noma'lum til: {code}. Mavjud: uz, ru, en")
