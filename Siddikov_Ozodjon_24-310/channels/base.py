"""BRIDGE pattern, IMPLEMENTATION side: how a message is physically delivered.

Why this pattern here
---------------------
Notification types (alert, reminder, promo) and delivery channels (console, file,
Telegram, SMS) change independently and any notification must work with any channel.
Without Bridge we would need a class for every pair (TelegramAlert, SmsAlert,
FileReminder, ...): 3 types x 4 channels = 12 classes, and one more channel would add
3 more. With Bridge a notification HOLDS a channel, so we need 3 + 4 = 7 classes and a new
channel is one new class that no notification knows about.

This file is the implementor interface; notifications/base.py is the abstraction.
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import TYPE_CHECKING

from core.models import NotificationType

if TYPE_CHECKING:  # only for type hints, avoids a circular import
    from recipients.recipients import User


class Channel(ABC):
    """Implementor interface of the Bridge."""

    name = "channel"  # short name used in the history and statistics

    def address_for(self, user: "User") -> str:
        """Which contact of the user this channel delivers to (default: the user's name)."""
        return user.name

    @abstractmethod
    def send(self, recipient: str, text: str, kind: NotificationType) -> bool:
        """Deliver `text` to the address `recipient`. Return True on success, False on failure.

        `kind` is passed along because some channels need it: the legacy SMS gateway wants a
        priority code that depends on the notification type.
        """
