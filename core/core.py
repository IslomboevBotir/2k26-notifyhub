
from notifications.types import (
    AlertNotification,
    ReminderNotification,
    PromoNotification
)

from channels.console import ConsoleChannel
from channels.file import FileChannel
from channels.telegram import TelegramChannel
from channels.sms_adapter import SmsChannelAdapter

from locales.factories import get_locale_factory

from decorators.message_decorators import (
    SimpleMessage,
    TimestampDecorator,
    SignatureDecorator,
    EncryptDecorator,
    UrgentDecorator
)

from core.history import NotificationHistory

from recipients.recipients import Recipient


class NotifyHub:
    """
    Facade Pattern:
    Tizimning barcha ichki qismlarini
    bitta sodda interfeys orqali boshqaradi.
    """

    channels = {
        "console": ConsoleChannel,
        "file": FileChannel,
        "telegram": TelegramChannel,
        "sms": SmsChannelAdapter
    }

    notification_types = {
        "alert": AlertNotification,
        "reminder": ReminderNotification,
        "promo": PromoNotification
    }

    decorators = {
        "timestamp": TimestampDecorator,
        "signature": SignatureDecorator,
        "encrypt": EncryptDecorator,
        "urgent": UrgentDecorator
    }

    @staticmethod
    def create_notification(
        notification_type,
        locale,
        channel,
        recipient,
        text,
        decorators=None
    ):

        history = NotificationHistory()

        # Kerakli kanalni topamiz
        channel_class = NotifyHub.channels.get(channel)

        # Kerakli bildirishnoma turini topamiz
        notification_class = NotifyHub.notification_types.get(
            notification_type
        )

        if channel_class is None:
            raise ValueError("Noto'g'ri kanal tanlandi!")

        if notification_class is None:
            raise ValueError("Noto'g'ri bildirishnoma turi!")

        # Tanlangan til uchun factory yaratamiz
        factory = get_locale_factory(locale)

        template_methods = {
            "alert": factory.create_alert_template,
            "reminder": factory.create_reminder_template,
            "promo": factory.create_promo_template
        }

        template = template_methods[notification_type]()

        # Notification obyektini yaratamiz
        notification = notification_class(
            channel=channel_class(),
            template=template
        )

        # Decorator uchun asosiy xabar
        message = SimpleMessage(text)

        # Kerakli decoratorlarni ketma-ket qo'llaymiz
        for decorator_name in decorators or []:

            decorator_class = NotifyHub.decorators.get(
                decorator_name
            )

            if decorator_class is None:
                raise ValueError(
                    f"Noma'lum decorator: {decorator_name}"
                )

            message = decorator_class(message)

        final_message = message.get_text()

        # Composite orqali guruhga yoki oddiy foydalanuvchiga yuboramiz
        if isinstance(recipient, Recipient):

            results = recipient.send(
                notification,
                final_message
            )

        else:

            result = notification.send(
                recipient,
                final_message
            )

            results = [
                {
                    "recipient": recipient,
                    "success": result
                }
            ]

        # Har bir qabul qiluvchi uchun tarixga yozamiz
        for item in results:

            history.add_record({
                "channel": channel,
                "type": notification_type,
                "recipient": item["recipient"],
                "success": item["success"]
            })

        return results

    @staticmethod
    def show_history():
        NotificationHistory().show_history()

    @staticmethod
    def show_stats():
        NotificationHistory().show_stats()
