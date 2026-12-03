"""Concrete implementor of the Bridge: a FAKE Telegram channel (nothing goes over the network)."""
from __future__ import annotations

from channels.base import Channel
from core.models import NotificationType


class TelegramChannel(Channel):
    name = "telegram"

    def address_for(self, user) -> str:
        return user.telegram

    def send(self, recipient: str, text: str, kind: NotificationType) -> bool:
        if not recipient.startswith("@"):  # simulated failure: the user has no Telegram handle
            return False
        print(f"[TELEGRAM → {recipient}] {text}")
        return True
