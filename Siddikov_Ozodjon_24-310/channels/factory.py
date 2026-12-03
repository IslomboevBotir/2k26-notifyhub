"""FACTORY METHOD pattern (bonus): create a channel from its name.

Why this pattern here
---------------------
The menu (and the Builder) only know a channel NAME such as "telegram". ChannelFactory
turns the name into the right object, so no other code calls concrete constructors like
TelegramChannel() or SmsChannelAdapter(LegacySmsGateway()). A new channel is added with
register() and nothing that already works has to change.

(This is the parameterised "create by name" variant described in the assignment.)
"""
from __future__ import annotations

from typing import Callable, Dict, List

from channels.base import Channel
from channels.console import ConsoleChannel
from channels.file import FileChannel
from channels.sms_adapter import SmsChannelAdapter
from channels.telegram import TelegramChannel


class ChannelFactory:
    _creators: Dict[str, Callable[[], Channel]] = {
        "console": ConsoleChannel,
        "file": FileChannel,
        "telegram": TelegramChannel,
        "sms": SmsChannelAdapter,
    }

    @classmethod
    def create(cls, name: str) -> Channel:
        """ChannelFactory.create("telegram") -> a TelegramChannel."""
        try:
            return cls._creators[name.strip().lower()]()
        except KeyError:
            raise ValueError(f"Unknown channel '{name}'. Choose from: {', '.join(cls._creators)}") from None

    @classmethod
    def register(cls, name: str, creator: Callable[[], Channel]) -> None:
        """Make a new channel available by name."""
        cls._creators[name.strip().lower()] = creator

    @classmethod
    def names(cls) -> List[str]:
        return list(cls._creators)
