
class NotificationBuilder:
    """
    Builder Pattern:
    Bildirishnomani bosqichma-bosqich sozlash va yaratish.
    """

    def __init__(self):
        self.reset()

    def reset(self):

        self._type = None
        self._locale = None
        self._channel = None
        self._recipient = None
        self._text = None
        self._decorators = []

        return self

    def type(self, notification_type):
        self._type = notification_type
        return self

    def locale(self, locale):
        self._locale = locale
        return self

    def channel(self, channel):
        self._channel = channel
        return self

    def to(self, recipient):
        self._recipient = recipient
        return self

    def text(self, message):
        self._text = message
        return self

    def with_timestamp(self):
        self._decorators.append("timestamp")
        return self

    def with_signature(self):
        self._decorators.append("signature")
        return self

    def with_encrypt(self):
        self._decorators.append("encrypt")
        return self

    def with_urgent(self):
        self._decorators.append("urgent")
        return self

    def build(self):

        required_fields = [
            self._type,
            self._locale,
            self._channel,
            self._recipient,
            self._text
        ]

        if any(value is None for value in required_fields):
            raise ValueError(
                "Barcha kerakli maydonlarni to'ldiring!"
            )

        from core.core import NotifyHub

        result = NotifyHub.create_notification(
            notification_type=self._type,
            locale=self._locale,
            channel=self._channel,
            recipient=self._recipient,
            text=self._text,
            decorators=self._decorators
        )

        self.reset()

        return result
