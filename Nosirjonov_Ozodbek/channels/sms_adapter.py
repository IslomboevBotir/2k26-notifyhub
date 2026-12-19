"""SMS kanali: eski SMS-shlyuz uchun adapter.

PATTERN: Adapter.
Nima uchun: ``LegacySmsGateway`` tashqi kutubxona, uni o'zgartirib bo'lmaydi.
Uning ``send_sms(phone, payload: bytes, priority_code) -> int`` interfeysi
tizimdagi ``Channel.send(recipient, text) -> bool`` ga mos emas.
``SmsChannelAdapter`` ikkalasini bog'laydi:
  * matnni bytes ga o'giradi;
  * bildirishnoma turini priority_code ga aylantiradi (Alert→1, Reminder→2, Promo→3);
  * javob kodini (200/400) True/False ga o'zgartiradi.
Adapter Channel'dan meros oladi, shuning uchun u Bridge'da oddiy kanal
sifatida ishlatiladi.
"""

from __future__ import annotations

import re
from typing import Dict, Optional

from channels.base import Channel
from notifications.kinds import NotificationKind
from recipients.recipients import User


class LegacySmsGateway:
    """Tashqi kutubxona (Adaptee). BU KLASSNI O'ZGARTIRISH MUMKIN EMAS."""

    _PHONE_RE = re.compile(r"^\+998\d{9}$")
    MAX_PAYLOAD = 1600

    def send_sms(self, phone: str, payload: bytes, priority_code: int) -> int:
        """Muvaffaqiyatli bo'lsa 200, xato bo'lsa 400 qaytaradi."""
        if (not self._PHONE_RE.match(phone or "")
                or not payload or len(payload) > self.MAX_PAYLOAD
                or priority_code not in (1, 2, 3)):
            print(f"[SMS ✗ {phone}] shlyuz xatosi: 400")
            return 400
        print(f"[SMS → {phone}] {payload.decode('utf-8')}")
        return 200


class SmsChannelAdapter(Channel):
    """LegacySmsGateway'ni Channel interfeysiga moslashtiruvchi adapter."""

    name = "sms"
    SUCCESS_CODE = 200
    DEFAULT_PRIORITY = 2
    PRIORITY_CODES: Dict[NotificationKind, int] = {
        NotificationKind.ALERT: 1,
        NotificationKind.REMINDER: 2,
        NotificationKind.PROMO: 3,
    }

    def __init__(self, gateway: Optional[LegacySmsGateway] = None) -> None:
        # Kompozitsiya: adapter shlyuzni ichida saqlaydi (Object Adapter)
        self._gateway = gateway or LegacySmsGateway()

    def _resolve_address(self, recipient: User) -> Optional[str]:
        return recipient.phone

    def _deliver(self, address: str, text: str, kind: Optional[NotificationKind]) -> bool:
        payload = text.encode("utf-8")
        priority = self.PRIORITY_CODES.get(kind, self.DEFAULT_PRIORITY) if kind else \
            self.DEFAULT_PRIORITY
        status = self._gateway.send_sms(address, payload, priority)
        return status == self.SUCCESS_CODE
