"""Kanallarni nomi bo'yicha yaratish.

PATTERN: Factory Method (bonus).
Nima uchun: Builder, Facade va menyu konkret kanal klasslarini bilmaydi,
ular faqat ``ChannelFactory.create("telegram")`` ni chaqiradi. Yangi kanal
``ChannelFactory.register("email", EmailChannel)`` orqali qo'shiladi va
boshqa kod o'zgarmaydi.
"""

from __future__ import annotations

from typing import Callable, Dict, List

from channels.base import Channel
from channels.console import ConsoleChannel
from channels.file import FileChannel
from channels.sms_adapter import SmsChannelAdapter
from channels.telegram import TelegramChannel

ChannelCreator = Callable[[], Channel]


class ChannelFactory:
    """Nomi bo'yicha kanal obyektini yaratuvchi fabrika."""

    _creators: Dict[str, ChannelCreator] = {
        "console": ConsoleChannel,
        "file": FileChannel,
        "telegram": TelegramChannel,
        "sms": SmsChannelAdapter,
    }

    @classmethod
    def create(cls, name: str) -> Channel:
        key = name.strip().lower()
        if key not in cls._creators:
            raise ValueError(f"Noma'lum kanal: '{name}'. Mavjud: {', '.join(cls.available())}")
        return cls._creators[key]()

    @classmethod
    def register(cls, name: str, creator: ChannelCreator) -> None:
        cls._creators[name.strip().lower()] = creator

    @classmethod
    def available(cls) -> List[str]:
        return list(cls._creators)
