"""Small shared data types (plain data, not a design pattern)."""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum


class NotificationType(Enum):
    """The three kinds of notifications required by the assignment."""

    ALERT = "alert"
    REMINDER = "reminder"
    PROMO = "promo"

    @classmethod
    def from_name(cls, name: str) -> "NotificationType":
        """Convert 'alert' / 'Reminder' / ... to the enum, or raise a friendly ValueError."""
        try:
            return cls(name.strip().lower())
        except ValueError:
            allowed = ", ".join(item.value for item in cls)
            raise ValueError(f"Unknown notification type '{name}'. Choose from: {allowed}") from None


@dataclass(frozen=True)
class DeliveryResult:
    """One delivery attempt: one message sent to one user. This is one row of the history."""

    kind: NotificationType
    channel: str
    locale: str
    recipient: str
    text: str
    success: bool
    sent_at: datetime = field(default_factory=datetime.now)
