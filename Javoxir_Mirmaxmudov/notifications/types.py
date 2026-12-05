from notifications.base import Notification


class AlertNotification(Notification):
    kind = "alert"

    def get_template(self):
        return self.factory.create_alert_template()


class ReminderNotification(Notification):
    kind = "reminder"

    def get_template(self):
        return self.factory.create_reminder_template()


class PromoNotification(Notification):
    kind = "promo"

    def get_template(self):
        return self.factory.create_promo_template()
