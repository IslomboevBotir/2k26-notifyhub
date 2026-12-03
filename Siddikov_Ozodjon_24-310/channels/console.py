"""Concrete implementor of the Bridge: prints the message to the console."""
from __future__ import annotations

from channels.base import Channel
from core.models import NotificationType


class ConsoleChannel(Channel):
    name = "console"

    def send(self, recipient: str, text: str, kind: NotificationType) -> bool:
        print(f"[CONSOLE → {recipient}] {text}")
        return True
