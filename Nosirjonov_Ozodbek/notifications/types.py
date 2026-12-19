"""Konkret bildirishnoma turlari (Bridge: aniqlashtirilgan abstraksiyalar).

Har bir tur faqat o'z shablonini tanlaydi. Kanal haqida hech narsa bilmaydi,
shuning uchun yangi kanal qo'shilganda bu fayl o'zgarmaydi.
"""

from __future__ import annotations

from typing import Dict, List, Type

from locales.factories import LocaleFactory, MessageTemplate
from notifications.base import Notification
from notifications.kinds import NotificationKind


class AlertNotification(Notification):
    """Ogohlantirish: server ishlamay qoldi, xavfsizlik va h.k."""

    kind = NotificationKind.ALERT

    def _create_template(self, locale: LocaleFactory) -> MessageTemplate:
        return locale.create_alert_template()


class ReminderNotification(Notification):
    """Eslatma: imtihon, to'lov muddati va h.k."""

    kind = NotificationKind.REMINDER

    def _create_template(self, locale: LocaleFactory) -> MessageTemplate:
        return locale.create_reminder_template()


class PromoNotification(Notification):
    """Reklama: chegirma, yangi kurs va h.k."""

    kind = NotificationKind.PROMO

    def _create_template(self, locale: LocaleFactory) -> MessageTemplate:
        return locale.create_promo_template()


NOTIFICATION_TYPES: Dict[str, Type[Notification]] = {
    cls.kind.value: cls for cls in (AlertNotification, ReminderNotification, PromoNotification)
}


def available_kinds() -> List[str]:
    return list(NOTIFICATION_TYPES)
