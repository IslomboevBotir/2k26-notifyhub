"""Refined abstractions of the Bridge: the three notification types.

Each type only decides WHICH template it needs from the locale factory (Abstract Factory);
delivery is delegated to the channel it holds (Bridge). Nothing here mentions a channel.
"""
from __future__ import annotations

from typing import Dict, Type

from core.models import NotificationType
from locales.factories import AlertTemplate, MessageTemplate, PromoTemplate, ReminderTemplate
from notifications.base import Notification


class AlertNotification(Notification):
    kind = NotificationType.ALERT

    def create_template(self) -> AlertTemplate:
        return self.locale.create_alert_template()


class ReminderNotification(Notification):
    kind = NotificationType.REMINDER

    def create_template(self) -> MessageTemplate:
        return self.locale.create_reminder_template()


class PromoNotification(Notification):
    kind = NotificationType.PROMO

    def create_template(self) -> MessageTemplate:
        return self.locale.create_promo_template()


# Used by the Builder: notification type -> class
NOTIFICATION_CLASSES: Dict[NotificationType, Type[Notification]] = {
    NotificationType.ALERT: AlertNotification,
    NotificationType.REMINDER: ReminderNotification,
    NotificationType.PROMO: PromoNotification,
}
