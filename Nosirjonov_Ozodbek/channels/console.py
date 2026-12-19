"""Konsol kanali (Bridge realizatsiyasi)."""

from __future__ import annotations

from typing import Optional

from channels.base import Channel
from notifications.kinds import NotificationKind
from recipients.recipients import User


class ConsoleChannel(Channel):
    """Xabarni to'g'ridan-to'g'ri konsolga chiqaradi."""

    name = "console"

    def _resolve_address(self, recipient: User) -> Optional[str]:
        return recipient.name

    def _deliver(self, address: str, text: str, kind: Optional[NotificationKind]) -> bool:
        print(f"[{self.label} → {address}] {text}")
        return True
