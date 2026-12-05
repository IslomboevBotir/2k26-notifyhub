"""FACTORY METHOD (bonus): ChannelFactory.create("telegram").

Nima uchun: kanal nomi (menyudan kelgan matn) bo'yicha obyekt yaratish
mantig'i bir joyda, main.py va Builder konkret klasslarni bilmaydi.
"""
from channels.console import ConsoleChannel
from channels.file import FileChannel
from channels.telegram import TelegramChannel
from channels.sms_adapter import SmsChannelAdapter


class ChannelFactory:
    _registry = {
        "console": ConsoleChannel,
        "file": FileChannel,
        "telegram": TelegramChannel,
        "sms": SmsChannelAdapter,
    }

    @classmethod
    def create(cls, name: str):
        try:
            return cls._registry[name.lower().strip()]()
        except KeyError:
            raise ValueError(f"Noma'lum kanal: {name}. Mavjud: {', '.join(cls._registry)}")

    @classmethod
    def names(cls):
        return list(cls._registry)
