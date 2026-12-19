"""Bildirishnomani bosqichma-bosqich yig'ish.

PATTERN: Builder (bonus).
Nima uchun: bildirishnoma ko'p qismdan iborat (tur, til, kanal, qabul qiluvchi,
matn, dekoratorlar tartibi). Builder ularni o'qilishi oson zanjir bilan yig'adi,
har bir qadamni tekshiradi va oxirida tayyor ``Dispatch`` qaytaradi:

    NotificationBuilder().type("alert").locale("uz").channel("sms") \\
        .to(group).text("...").with_timestamp().build().send()
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional, Union

from channels.base import Channel
from channels.factory import ChannelFactory
from decorators.message_decorators import (
    EncryptDecorator, SignatureDecorator, TimestampDecorator, UrgentDecorator,
)
from locales.factories import LocaleFactory, get_locale_factory
from notifications.base import DecoratorFactory, DeliveryReport, Notification
from notifications.types import NOTIFICATION_TYPES, available_kinds
from recipients.recipients import Recipient

AVAILABLE_EXTRAS = ("timestamp", "signature", "encrypt", "urgent")


@dataclass
class Dispatch:
    """Yuborishga tayyor bildirishnoma: kimga va qanday matn."""

    notification: Notification
    recipient: Recipient
    text: str

    def preview(self) -> str:
        return self.notification.compose(self.text)

    def send(self) -> DeliveryReport:
        return self.notification.send(self.recipient, self.text)


class NotificationBuilder:
    """Fluent interfeysli Builder."""

    def __init__(self) -> None:
        self._kind: Optional[str] = None
        self._locale: Optional[LocaleFactory] = None
        self._channel: Optional[Channel] = None
        self._recipient: Optional[Recipient] = None
        self._text: Optional[str] = None
        self._extras: List[str] = []

    def type(self, kind: str) -> "NotificationBuilder":
        key = kind.strip().lower()
        if key not in NOTIFICATION_TYPES:
            raise ValueError(f"Noma'lum tur: '{kind}'. Mavjud: {', '.join(available_kinds())}")
        self._kind = key
        return self

    def locale(self, code: str) -> "NotificationBuilder":
        self._locale = get_locale_factory(code)
        return self

    def channel(self, channel: Union[str, Channel]) -> "NotificationBuilder":
        self._channel = ChannelFactory.create(channel) if isinstance(channel, str) else channel
        return self

    def to(self, recipient: Recipient) -> "NotificationBuilder":
        self._recipient = recipient
        return self

    def text(self, text: str) -> "NotificationBuilder":
        if not text or not text.strip():
            raise ValueError("Xabar matni bo'sh bo'lmasligi kerak")
        self._text = text.strip()
        return self

    def with_extra(self, name: str) -> "NotificationBuilder":
        key = name.strip().lower()
        if key not in AVAILABLE_EXTRAS:
            raise ValueError(f"Noma'lum qo'shimcha: '{name}'. "
                             f"Mavjud: {', '.join(AVAILABLE_EXTRAS)}")
        self._extras.append(key)
        return self

    def with_timestamp(self) -> "NotificationBuilder":
        return self.with_extra("timestamp")

    def with_signature(self) -> "NotificationBuilder":
        return self.with_extra("signature")

    def with_encryption(self) -> "NotificationBuilder":
        return self.with_extra("encrypt")

    def with_urgent(self) -> "NotificationBuilder":
        return self.with_extra("urgent")

    def _decorator_factory(self, name: str, locale: LocaleFactory) -> DecoratorFactory:
        if name == "timestamp":
            return TimestampDecorator
        if name == "signature":
            # Imzo ham tanlangan til fabrikasidan olinadi -> tillar aralashmaydi
            return lambda msg: SignatureDecorator(msg, locale.signature())
        if name == "encrypt":
            return EncryptDecorator
        return UrgentDecorator

    def build(self) -> Dispatch:
        missing = [name for name, value in (
            ("type", self._kind), ("channel", self._channel),
            ("to", self._recipient), ("text", self._text),
        ) if value is None]
        if missing:
            raise ValueError(f"Builder to'liq emas, yetishmayapti: {', '.join(missing)}")

        locale = self._locale or get_locale_factory("uz")
        decorators = [self._decorator_factory(name, locale) for name in self._extras]
        notification = NOTIFICATION_TYPES[self._kind](self._channel, locale, decorators)
        return Dispatch(notification, self._recipient, self._text)
