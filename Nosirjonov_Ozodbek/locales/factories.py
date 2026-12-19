"""Tillar bo'yicha xabar shablonlari.

PATTERN: Abstract Factory.
Nima uchun: har bir fabrika bitta til uchun o'zaro mos obyektlar oilasini
(ogohlantirish, eslatma, reklama shablonlari va imzo) yaratadi. Notification
faqat bitta fabrika bilan ishlagani uchun bitta xabarda o'zbekcha sarlavha va
ruscha imzo kabi turli tillar aralashib ketmaydi. Yangi til qo'shish uchun
yangi fabrika va 3 ta shablon yoziladi, qolgan kod o'zgarmaydi.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Dict, List, Type


# ---------- Abstrakt mahsulotlar ----------

class MessageTemplate(ABC):
    """Barcha shablonlar uchun umumiy interfeys."""

    locale: str = ""

    @abstractmethod
    def render(self, text: str) -> str:
        """Matnni shablon ko'rinishiga keltiradi."""


class AlertTemplate(MessageTemplate, ABC):
    """Ogohlantirish shabloni."""


class ReminderTemplate(MessageTemplate, ABC):
    """Eslatma shabloni."""


class PromoTemplate(MessageTemplate, ABC):
    """Reklama shabloni."""


# ---------- O'zbek tili ----------

class UzAlertTemplate(AlertTemplate):
    locale = "uz"

    def render(self, text: str) -> str:
        return f"⚠️ DIQQAT: {text}"


class UzReminderTemplate(ReminderTemplate):
    locale = "uz"

    def render(self, text: str) -> str:
        return f"Eslatma: {text}"


class UzPromoTemplate(PromoTemplate):
    locale = "uz"

    def render(self, text: str) -> str:
        return f"🎁 Aksiya: {text}"


# ---------- Rus tili ----------

class RuAlertTemplate(AlertTemplate):
    locale = "ru"

    def render(self, text: str) -> str:
        return f"⚠️ ВНИМАНИЕ: {text}"


class RuReminderTemplate(ReminderTemplate):
    locale = "ru"

    def render(self, text: str) -> str:
        return f"Напоминание: {text}"


class RuPromoTemplate(PromoTemplate):
    locale = "ru"

    def render(self, text: str) -> str:
        return f"🎁 Акция: {text}"


# ---------- Ingliz tili ----------

class EnAlertTemplate(AlertTemplate):
    locale = "en"

    def render(self, text: str) -> str:
        return f"⚠️ ATTENTION: {text}"


class EnReminderTemplate(ReminderTemplate):
    locale = "en"

    def render(self, text: str) -> str:
        return f"Reminder: {text}"


class EnPromoTemplate(PromoTemplate):
    locale = "en"

    def render(self, text: str) -> str:
        return f"🎁 Promo: {text}"


# ---------- Abstrakt fabrika va konkret fabrikalar ----------

class LocaleFactory(ABC):
    """Bitta til uchun shablonlar oilasini yaratuvchi abstrakt fabrika."""

    code: str = ""

    @abstractmethod
    def create_alert_template(self) -> AlertTemplate: ...

    @abstractmethod
    def create_reminder_template(self) -> ReminderTemplate: ...

    @abstractmethod
    def create_promo_template(self) -> PromoTemplate: ...

    @abstractmethod
    def signature(self) -> str:
        """Shu tildagi imzo matni (SignatureDecorator uchun)."""


class UzFactory(LocaleFactory):
    code = "uz"

    def create_alert_template(self) -> AlertTemplate:
        return UzAlertTemplate()

    def create_reminder_template(self) -> ReminderTemplate:
        return UzReminderTemplate()

    def create_promo_template(self) -> PromoTemplate:
        return UzPromoTemplate()

    def signature(self) -> str:
        return "— NotifyHub jamoasi"


class RuFactory(LocaleFactory):
    code = "ru"

    def create_alert_template(self) -> AlertTemplate:
        return RuAlertTemplate()

    def create_reminder_template(self) -> ReminderTemplate:
        return RuReminderTemplate()

    def create_promo_template(self) -> PromoTemplate:
        return RuPromoTemplate()

    def signature(self) -> str:
        return "— Команда NotifyHub"


class EnFactory(LocaleFactory):
    code = "en"

    def create_alert_template(self) -> AlertTemplate:
        return EnAlertTemplate()

    def create_reminder_template(self) -> ReminderTemplate:
        return EnReminderTemplate()

    def create_promo_template(self) -> PromoTemplate:
        return EnPromoTemplate()

    def signature(self) -> str:
        return "— NotifyHub team"


_FACTORIES: Dict[str, Type[LocaleFactory]] = {
    UzFactory.code: UzFactory,
    RuFactory.code: RuFactory,
    EnFactory.code: EnFactory,
}


def get_locale_factory(code: str) -> LocaleFactory:
    """Til kodi bo'yicha mos fabrikani qaytaradi."""
    try:
        return _FACTORIES[code.strip().lower()]()
    except KeyError:
        raise ValueError(f"Noma'lum til: '{code}'. Mavjud: {', '.join(available_locales())}")


def available_locales() -> List[str]:
    return list(_FACTORIES)
