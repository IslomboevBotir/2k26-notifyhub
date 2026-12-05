"""BUILDER (bonus): NotificationBuilder.

Nima uchun: bildirishnoma ko'p parametrli (tur, til, kanal, qabul qiluvchi,
matn, qo'shimchalar). Zanjirli chaqiruv o'qishni osonlashtiradi va
validatsiyani build() ga jamlaydi.
"""
from channels.factory import ChannelFactory
from decorators.message_decorators import DECORATORS
from locales.factories import get_locale_factory
from notifications.types import NOTIFICATION_TYPES


class NotificationBuilder:
    def __init__(self):
        self._type = None
        self._locale = "uz"
        self._channel = None
        self._recipient = None
        self._text = ""
        self._decorators = []

    def type(self, name):
        self._type = name.lower().strip(); return self

    def locale(self, code):
        self._locale = code; return self

    def channel(self, name):
        self._channel = name; return self

    def to(self, recipient):
        self._recipient = recipient; return self

    def text(self, text):
        self._text = text; return self

    def _add(self, name):
        if name not in self._decorators:
            self._decorators.append(name)
        return self

    def with_timestamp(self): return self._add("timestamp")
    def with_signature(self): return self._add("signature")
    def with_encrypt(self):   return self._add("encrypt")
    def with_urgent(self):    return self._add("urgent")

    def with_decorators(self, names):
        for n in names:
            if n not in DECORATORS:
                raise ValueError(f"Noma'lum qo'shimcha: {n}")
            self._add(n)
        return self

    def build(self):
        if self._type not in NOTIFICATION_TYPES:
            raise ValueError("Tur noto'g'ri (alert / reminder / promo)")
        if self._channel is None:
            raise ValueError("Kanal tanlanmagan")
        if self._recipient is None:
            raise ValueError("Qabul qiluvchi tanlanmagan")
        if not self._text:
            raise ValueError("Matn bo'sh")
        return NOTIFICATION_TYPES[self._type](
            channel=ChannelFactory.create(self._channel),
            locale_factory=get_locale_factory(self._locale),
            recipient=self._recipient,
            text=self._text,
            decorators=self._decorators,
        )
