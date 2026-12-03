"""BUILDER pattern (bonus): build a notification step by step.

Why this pattern here
---------------------
A notification has many parts: type, language, channel, recipient, text and a list of
add-ons. A constructor with that many arguments is hard to read and easy to get wrong, and
the menu collects the parts one at a time anyway. The builder collects them in any order,
checks that nothing is missing in build(), and turns the NAMES the user typed ("sms", "ru")
into real objects by using the factories (ChannelFactory, get_locale_factory).

    NotificationBuilder().type("alert").locale("ru").channel("sms") \
        .to(group).text("Server is down").with_timestamp().build()
"""
from __future__ import annotations

from typing import List, Optional, Type

from channels.base import Channel
from channels.factory import ChannelFactory
from core.models import NotificationType
from decorators.message_decorators import ADDONS, MessageDecorator
from locales.factories import LocaleFactory, get_locale_factory
from notifications.base import Notification
from notifications.types import NOTIFICATION_CLASSES
from recipients.recipients import Recipient


class NotificationBuilder:
    def __init__(self) -> None:
        self._kind: Optional[NotificationType] = None
        self._locale: Optional[LocaleFactory] = None
        self._channel: Optional[Channel] = None
        self._recipient: Optional[Recipient] = None
        self._text = ""
        self._decorators: List[Type[MessageDecorator]] = []

    @staticmethod
    def addon_names() -> List[str]:
        return list(ADDONS)

    def type(self, name: str) -> "NotificationBuilder":
        self._kind = NotificationType.from_name(name)
        return self

    def locale(self, code: str) -> "NotificationBuilder":
        self._locale = get_locale_factory(code)  # Abstract Factory
        return self

    def channel(self, name: str) -> "NotificationBuilder":
        self._channel = ChannelFactory.create(name)  # Factory Method
        return self

    def to(self, recipient: Recipient) -> "NotificationBuilder":
        self._recipient = recipient
        return self

    def text(self, text: str) -> "NotificationBuilder":
        self._text = text
        return self

    def with_addon(self, name: str) -> "NotificationBuilder":
        key = name.strip().lower()
        if key not in ADDONS:
            raise ValueError(f"Unknown add-on '{name}'. Choose from: {', '.join(ADDONS)}")
        self._decorators.append(ADDONS[key])  # the order of the calls is the order of wrapping
        return self

    def with_timestamp(self) -> "NotificationBuilder":
        return self.with_addon("timestamp")

    def with_signature(self) -> "NotificationBuilder":
        return self.with_addon("signature")

    def with_encryption(self) -> "NotificationBuilder":
        return self.with_addon("encrypt")

    def with_urgent(self) -> "NotificationBuilder":
        return self.with_addon("urgent")

    def build(self) -> Notification:
        parts = (
            ("type", self._kind),
            ("language", self._locale),
            ("channel", self._channel),
            ("recipient", self._recipient),
        )
        missing = [label for label, value in parts if value is None]
        if missing:
            raise ValueError("Cannot build the notification, missing: " + ", ".join(missing))
        if not self._text.strip():
            raise ValueError("Cannot build the notification: the text is empty")
        notification_class = NOTIFICATION_CLASSES[self._kind]
        return notification_class(
            channel=self._channel,
            locale=self._locale,
            text=self._text,
            recipient=self._recipient,
            decorators=list(self._decorators),
        )
