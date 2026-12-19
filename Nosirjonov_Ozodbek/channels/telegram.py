"""Telegram kanali - imitatsiya (Bridge realizatsiyasi)."""

from __future__ import annotations

from typing import Optional

from channels.base import Channel
from notifications.kinds import NotificationKind
from recipients.recipients import User


class TelegramChannel(Channel):
    """Haqiqiy so'rov yubormaydi, faqat konsolga belgisi bilan chiqaradi."""

    name = "telegram"
    MAX_LENGTH = 4096  # Telegram'dagi xabar uzunligi chegarasi

    def _resolve_address(self, recipient: User) -> Optional[str]:
        return recipient.telegram

    def _deliver(self, address: str, text: str, kind: Optional[NotificationKind]) -> bool:
        if len(text) > self.MAX_LENGTH:
            print(f"[{self.label} ✗ {address}] xabar juda uzun ({len(text)} belgi)")
            return False
        print(f"[{self.label} → {address}] {text}")
        return True
