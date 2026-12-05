"""DECORATOR: xabarni istalgan tartibda va miqdorda o'rash.

Nima uchun: with_timestamp=True, encrypt=True kabi flaglar Notification
klassini shishirib yuboradi va tartibni boshqarib bo'lmaydi. Decorator'lar
mustaqil, ixtiyoriy tartibda birlashadi: Signature(Timestamp(Message(...))).
"""
import base64
from abc import ABC, abstractmethod
from datetime import datetime


class Message(ABC):
    @abstractmethod
    def get_text(self) -> str: ...


class PlainMessage(Message):
    def __init__(self, text: str):
        self._text = text

    def get_text(self) -> str:
        return self._text


class MessageDecorator(Message):
    def __init__(self, wrapped: Message):
        self._wrapped = wrapped

    def get_text(self) -> str:
        return self._wrapped.get_text()


class TimestampDecorator(MessageDecorator):
    def get_text(self):
        return f"{self._wrapped.get_text()} [{datetime.now().strftime('%d.%m.%Y %H:%M')}]"


class SignatureDecorator(MessageDecorator):
    def get_text(self):
        return f"{self._wrapped.get_text()} — NotifyHub jamoasi"


class EncryptDecorator(MessageDecorator):
    """Base64 bilan kodlash (Unicode bilan xavfsiz ishlaydi)."""
    def get_text(self):
        raw = self._wrapped.get_text().encode("utf-8")
        return "🔒 " + base64.b64encode(raw).decode("ascii")


class UrgentDecorator(MessageDecorator):
    def get_text(self):
        return f"🔴 {self._wrapped.get_text().upper()}"


DECORATORS = {
    "timestamp": TimestampDecorator,
    "signature": SignatureDecorator,
    "encrypt": EncryptDecorator,
    "urgent": UrgentDecorator,
}
