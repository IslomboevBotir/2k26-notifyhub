"""Yetkazish kanallari uchun asos.

PATTERN: Bridge (realizatsiya tomoni).
Nima uchun: Channel - Bridge'ning "realizatsiya" ierarxiyasi. Notification
(abstraksiya) faqat shu interfeysni biladi, shuning uchun yangi kanal
qo'shilganda bildirishnoma klasslari o'zgarmaydi.

``send`` ichida Template Method qo'llangan: manzilni tekshirish hamma kanal
uchun bir xil, faqat ``_resolve_address`` va ``_deliver`` farq qiladi.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Optional

from notifications.kinds import NotificationKind
from recipients.recipients import User


class Channel(ABC):
    """Barcha kanallar uchun umumiy interfeys: send(recipient, text)."""

    name: str = "base"

    @property
    def label(self) -> str:
        return self.name.upper()

    def send(self, recipient: User, text: str,
             kind: Optional[NotificationKind] = None) -> bool:
        """Xabarni foydalanuvchiga yuboradi. Muvaffaqiyatli bo'lsa True.

        ``kind`` ixtiyoriy: ko'p kanallarga kerak emas, lekin SMS adapteri
        undan ustuvorlik kodini hisoblashda foydalanadi.
        """
        address = self._resolve_address(recipient)
        if not address:
            print(f"[{self.label} ✗ {recipient.name}] manzil ko'rsatilmagan, yuborilmadi")
            return False
        return self._deliver(address, text, kind)

    @abstractmethod
    def _resolve_address(self, recipient: User) -> Optional[str]:
        """Foydalanuvchining shu kanaldagi manzilini qaytaradi."""

    @abstractmethod
    def _deliver(self, address: str, text: str, kind: Optional[NotificationKind]) -> bool:
        """Xabarni haqiqatda yetkazadi."""
