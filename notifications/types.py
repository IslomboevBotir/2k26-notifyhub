
from notifications.base import Notification


class AlertNotification(Notification):
    """Bridge: Ogohlantirish bildirishnomasi."""

    notification_type = "alert"

    def send(self, recipient, message):
        return self.deliver(recipient, message)


class ReminderNotification(Notification):
    """Bridge: Eslatma bildirishnomasi."""

    notification_type = "reminder"

    def send(self, recipient, message):
        return self.deliver(recipient, message)


class PromoNotification(Notification):
    """Bridge: Reklama bildirishnomasi."""

    notification_type = "promo"

    def send(self, recipient, message):
        return self.deliver(recipient, message)
