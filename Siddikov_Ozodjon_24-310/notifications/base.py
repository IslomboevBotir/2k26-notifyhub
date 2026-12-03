"""BRIDGE pattern, ABSTRACTION side (plus the places where the other patterns plug in).

A Notification does not know HOW it is delivered: it holds a Channel and calls
channel.send(...). That is the Bridge (see channels/base.py for why it is used).

How the other patterns connect here:
  * ABSTRACT FACTORY - each subclass asks its locale factory for ITS template, so a
    message is always in one language (see create_template).
  * DECORATOR - the add-ons wrap the rendered message in the order the user chose
    (see compose).
  * COMPOSITE - `recipient` may be a User or a Group; send() treats both the same way.
  * SINGLETON - every delivery attempt is recorded in the one NotificationHistory.
  * PROTOTYPE (bonus) - clone() copies a notification so it can be reused as a template.
"""
from __future__ import annotations

import copy
from abc import ABC, abstractmethod
from typing import Callable, List, Optional, Sequence

from channels.base import Channel
from core.history import NotificationHistory
from core.models import DeliveryResult, NotificationType
from decorators.message_decorators import Message, PlainMessage
from locales.factories import LocaleFactory, MessageTemplate
from recipients.recipients import Recipient


class Notification(ABC):
    """Abstraction of the Bridge. Subclasses (Alert, Reminder, Promo) set `kind`."""

    kind: NotificationType

    def __init__(
        self,
        channel: Channel,
        locale: LocaleFactory,
        text: str = "",
        recipient: Optional[Recipient] = None,
        decorators: Optional[Sequence[Callable[[Message], Message]]] = None,
    ) -> None:
        self.channel = channel  # <- the Bridge: a reference to the implementation side
        self.locale = locale
        self.text = text
        self.recipient = recipient
        self.decorators = list(decorators or [])

    @abstractmethod
    def create_template(self) -> MessageTemplate:
        """Abstract Factory hook: every notification type asks the locale for its own template."""

    def compose(self) -> str:
        """Build the final text: template of the chosen language, then the add-ons in order."""
        message: Message = PlainMessage(self.create_template().render(self.text))
        for decorate in self.decorators:  # Decorator: each add-on wraps the previous message
            message = decorate(message)
        return message.get_text()

    def send(self) -> List[DeliveryResult]:
        """Send to every user behind the recipient and record each attempt in the history."""
        if self.recipient is None:
            raise ValueError("The notification has no recipient")
        text = self.compose()  # built once, so every recipient gets the same text
        history = NotificationHistory()  # Singleton
        results: List[DeliveryResult] = []
        for user in self.recipient.get_users():  # Composite: works for a User and for a Group
            address = self.channel.address_for(user)
            success = self.channel.send(address, text, self.kind)  # Bridge: delegate delivery
            result = DeliveryResult(
                self.kind, self.channel.name, self.locale.code, address or user.name, text, success
            )
            history.record(result)
            results.append(result)
        return results

    def clone(self) -> "Notification":
        """Prototype: an independent copy; change its text or recipient and send it again."""
        duplicate = copy.copy(self)
        duplicate.decorators = list(self.decorators)  # the copy gets its own add-on list
        return duplicate
