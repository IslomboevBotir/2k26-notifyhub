from channels.factory import ChannelFactory
from locales.factories import get_factory
from notifications.types import AlertNotification, ReminderNotification, PromoNotification


# Builder: bildirishnomani bosqichma-bosqich yig'adi
class NotificationBuilder:
    TYPES = {
        "alert": AlertNotification,
        "reminder": ReminderNotification,
        "promo": PromoNotification,
    }

    def __init__(self):
        self._type = None
        self._locale = "uz"
        self._channel = None
        self._recipient = None
        self._text = ""
        self._extras = []

    def type(self, name):
        if name not in self.TYPES:
            raise ValueError("Noma'lum tur: " + name)
        self._type = name
        return self

    def locale(self, name):
        self._locale = name
        return self

    def channel(self, name):
        self._channel = name
        return self

    def to(self, recipient):
        self._recipient = recipient
        return self

    def text(self, text):
        self._text = text
        return self

    def with_timestamp(self):
        self._extras.append("timestamp")
        return self

    def with_signature(self):
        self._extras.append("signature")
        return self

    def with_encrypt(self):
        self._extras.append("encrypt")
        return self

    def with_urgent(self):
        self._extras.append("urgent")
        return self

    def build(self):
        if self._type is None or self._channel is None or self._recipient is None:
            raise ValueError("Tur, kanal va qabul qiluvchi ko'rsatilishi kerak")
        cls = self.TYPES[self._type]
        return cls(
            ChannelFactory.create(self._channel),
            get_factory(self._locale),
            self._text,
            self._recipient,
            self._extras,
        )
