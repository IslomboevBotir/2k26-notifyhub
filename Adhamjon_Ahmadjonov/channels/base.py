"""BRIDGE (realizatsiya tomoni): Channel.

Nima uchun: yetkazish usuli bildirishnoma turidan mustaqil. Yangi kanal
qo'shilganda Notification klasslariga tegilmaydi.
"""
from abc import ABC, abstractmethod


class Channel(ABC):
    name = "channel"

    @abstractmethod
    def send(self, recipient, text: str, kind: str = "alert") -> bool:
        """recipient — User obyekti, text — tayyor xabar, kind — bildirishnoma turi."""
