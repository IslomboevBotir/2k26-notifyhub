"""ABSTRACT FACTORY pattern: one factory per language, each creating a whole FAMILY of templates.

Why this pattern here
---------------------
A message must never mix languages (for example a Russian alert prefix together with an
Uzbek reminder prefix). A language factory guarantees that: everything it creates
(alert template + reminder template + promo template) belongs to the SAME language.
The rest of the program only talks to the abstract LocaleFactory, so adding a new
language means adding one factory and its three templates - no other code changes.

    LocaleFactory (abstract)
    |- UzFactory -> UzAlertTemplate, UzReminderTemplate, UzPromoTemplate
    |- RuFactory -> RuAlertTemplate, RuReminderTemplate, RuPromoTemplate
    '- EnFactory -> EnAlertTemplate, EnReminderTemplate, EnPromoTemplate
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Dict, List, Type


# --- Abstract products: the kinds of template every language must provide ------------
class MessageTemplate(ABC):
    """Common interface of all templates: turn plain text into a ready-to-send message."""

    @abstractmethod
    def render(self, text: str) -> str:
        ...


class AlertTemplate(MessageTemplate):
    """Abstract product A: template for alerts."""


class ReminderTemplate(MessageTemplate):
    """Abstract product B: template for reminders."""


class PromoTemplate(MessageTemplate):
    """Abstract product C: template for promotions."""


# --- Concrete products: Uzbek family --------------------------------------------------
class UzAlertTemplate(AlertTemplate):
    def render(self, text: str) -> str:
        return f"⚠️ DIQQAT: {text}"


class UzReminderTemplate(ReminderTemplate):
    def render(self, text: str) -> str:
        return f"Eslatma: {text}"


class UzPromoTemplate(PromoTemplate):
    def render(self, text: str) -> str:
        return f"🎁 Aksiya: {text}"


# --- Concrete products: Russian family ------------------------------------------------
class RuAlertTemplate(AlertTemplate):
    def render(self, text: str) -> str:
        return f"⚠️ ВНИМАНИЕ: {text}"


class RuReminderTemplate(ReminderTemplate):
    def render(self, text: str) -> str:
        return f"Напоминание: {text}"


class RuPromoTemplate(PromoTemplate):
    def render(self, text: str) -> str:
        return f"🎁 Акция: {text}"


# --- Concrete products: English family ------------------------------------------------
class EnAlertTemplate(AlertTemplate):
    def render(self, text: str) -> str:
        return f"⚠️ WARNING: {text}"


class EnReminderTemplate(ReminderTemplate):
    def render(self, text: str) -> str:
        return f"Reminder: {text}"


class EnPromoTemplate(PromoTemplate):
    def render(self, text: str) -> str:
        return f"🎁 Offer: {text}"


# --- Abstract factory -----------------------------------------------------------------
class LocaleFactory(ABC):
    """Declares one creation method per product of the family."""

    code = ""  # language code, e.g. "uz"

    @abstractmethod
    def create_alert_template(self) -> AlertTemplate:
        ...

    @abstractmethod
    def create_reminder_template(self) -> ReminderTemplate:
        ...

    @abstractmethod
    def create_promo_template(self) -> PromoTemplate:
        ...


# --- Concrete factories ---------------------------------------------------------------
class UzFactory(LocaleFactory):
    code = "uz"

    def create_alert_template(self) -> AlertTemplate:
        return UzAlertTemplate()

    def create_reminder_template(self) -> ReminderTemplate:
        return UzReminderTemplate()

    def create_promo_template(self) -> PromoTemplate:
        return UzPromoTemplate()


class RuFactory(LocaleFactory):
    code = "ru"

    def create_alert_template(self) -> AlertTemplate:
        return RuAlertTemplate()

    def create_reminder_template(self) -> ReminderTemplate:
        return RuReminderTemplate()

    def create_promo_template(self) -> PromoTemplate:
        return RuPromoTemplate()


class EnFactory(LocaleFactory):
    code = "en"

    def create_alert_template(self) -> AlertTemplate:
        return EnAlertTemplate()

    def create_reminder_template(self) -> ReminderTemplate:
        return EnReminderTemplate()

    def create_promo_template(self) -> PromoTemplate:
        return EnPromoTemplate()


# --- Helpers used by the Builder and the menu -----------------------------------------
_FACTORIES: Dict[str, Type[LocaleFactory]] = {"uz": UzFactory, "ru": RuFactory, "en": EnFactory}


def available_locales() -> List[str]:
    """Language codes the program supports."""
    return list(_FACTORIES)


def get_locale_factory(code: str) -> LocaleFactory:
    """Return the factory for a language code ('uz', 'ru' or 'en')."""
    try:
        return _FACTORIES[code.strip().lower()]()
    except KeyError:
        raise ValueError(f"Unknown language '{code}'. Choose from: {', '.join(_FACTORIES)}") from None
