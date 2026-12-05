from notifications.base import Notification


class AlertNotification(Notification):
    kind = "alert"
    def create_template(self):
        return self.locale_factory.create_alert_template()


class ReminderNotification(Notification):
    kind = "reminder"
    def create_template(self):
        return self.locale_factory.create_reminder_template()


class PromoNotification(Notification):
    kind = "promo"
    def create_template(self):
        return self.locale_factory.create_promo_template()


NOTIFICATION_TYPES = {
    "alert": AlertNotification,
    "reminder": ReminderNotification,
    "promo": PromoNotification,
}
