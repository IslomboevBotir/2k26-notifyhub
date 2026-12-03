"""ADAPTER pattern: connects the old SMS gateway to our Channel interface.

Why this pattern here
---------------------
The company already has a ready SMS gateway, LegacySmsGateway, that we must NOT modify
(in real life it is a third-party library, or code other teams depend on). Its interface
does not match ours:

    ours:    Channel.send(recipient: str, text: str, kind) -> bool
    legacy:  send_sms(phone: str, payload: bytes, priority_code: int) -> int   (200 or 400)

SmsChannelAdapter "translates" between the two: str -> bytes, notification type -> priority
code (Alert=1, Reminder=2, Promo=3) and status code -> True/False. So the rest of the
program uses SMS exactly like any other channel and never learns about the legacy API.
"""
from __future__ import annotations

from typing import Optional

from channels.base import Channel
from core.models import NotificationType


class LegacySmsGateway:
    """THIRD-PARTY CODE given by the assignment - do not change its interface.

    (Here it is a small stand-in that follows the given signature so the program can run
    without a real SMS provider. It "sends" by printing and answers 200 or 400.)
    """

    def send_sms(self, phone: str, payload: bytes, priority_code: int) -> int:
        """Returns 200 on success, 400 on error."""
        phone_is_valid = phone.startswith("+") and phone[1:].isdigit() and 11 <= len(phone) <= 14
        if not phone_is_valid or not payload or priority_code not in (1, 2, 3):
            return 400
        print(f"[SMS → {phone}] {payload.decode('utf-8')}")
        return 200


class SmsChannelAdapter(Channel):
    """Adapter: makes LegacySmsGateway look like a normal Channel."""

    name = "sms"

    # notification type -> priority code understood by the legacy gateway
    PRIORITY = {
        NotificationType.ALERT: 1,
        NotificationType.REMINDER: 2,
        NotificationType.PROMO: 3,
    }

    def __init__(self, gateway: Optional[LegacySmsGateway] = None) -> None:
        self._gateway = gateway or LegacySmsGateway()

    def address_for(self, user) -> str:
        return user.phone

    def send(self, recipient: str, text: str, kind: NotificationType) -> bool:
        payload = text.encode("utf-8")  # str -> bytes
        priority_code = self.PRIORITY[kind]  # notification type -> priority code
        status = self._gateway.send_sms(recipient, payload, priority_code)
        return status == 200  # status code -> True / False
