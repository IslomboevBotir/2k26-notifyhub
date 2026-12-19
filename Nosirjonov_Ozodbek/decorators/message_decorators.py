"""Xabarni qo'shimcha qayta ishlash.

PATTERN: Decorator.
Nima uchun: vaqt belgisi, imzo, shifrlash va shoshilinchlik belgisi xabarga
istalgan tartibda va istalgan miqdorda qo'shiladi. Har bir kombinatsiya uchun
alohida klass yozish (TimestampSignedEncryptedMessage ...) o'rniga xabar
qatlamma-qatlam o'raladi:
    SignatureDecorator(TimestampDecorator(Message("Dars ko'chirildi")))
"""

from __future__ import annotations

import base64
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Callable

from locales.factories import MessageTemplate


class MessageComponent(ABC):
    """Decorator komponenti: matn qaytaradigan har qanday xabar."""

    @abstractmethod
    def render(self) -> str:
        """Yakuniy matnni qaytaradi."""


class Message(MessageComponent):
    """Oddiy matnli xabar (konkret komponent)."""

    def __init__(self, text: str) -> None:
        self.text = text

    def render(self) -> str:
        return self.text


class TemplatedMessage(MessageComponent):
    """Til shabloni qo'llangan xabar (Abstract Factory mahsuloti bilan bog'lanish)."""

    def __init__(self, template: MessageTemplate, text: str) -> None:
        self.template = template
        self.text = text

    def render(self) -> str:
        return self.template.render(self.text)


class MessageDecorator(MessageComponent, ABC):
    """Barcha dekoratorlar uchun asos: ichidagi komponentni o'rab oladi."""

    def __init__(self, wrapped: MessageComponent) -> None:
        self._wrapped = wrapped

    @property
    def wrapped(self) -> MessageComponent:
        return self._wrapped


class TimestampDecorator(MessageDecorator):
    """Xabar oxiriga sana va vaqtni qo'shadi."""

    def __init__(self, wrapped: MessageComponent,
                 clock: Callable[[], datetime] = datetime.now,
                 fmt: str = "%d.%m.%Y %H:%M") -> None:
        super().__init__(wrapped)
        self._clock = clock
        self._fmt = fmt

    def render(self) -> str:
        return f"{self._wrapped.render()} [{self._clock().strftime(self._fmt)}]"


class SignatureDecorator(MessageDecorator):
    """Xabar oxiriga imzo qo'shadi."""

    def __init__(self, wrapped: MessageComponent,
                 signature: str = "— NotifyHub jamoasi") -> None:
        super().__init__(wrapped)
        self.signature = signature

    def render(self) -> str:
        return f"{self._wrapped.render()} {self.signature}"


class EncryptDecorator(MessageDecorator):
    """Matnni Base64 orqali kodlaydi (o'quv maqsadidagi "shifrlash")."""

    PREFIX = "[ENC] "

    def render(self) -> str:
        encoded = base64.b64encode(self._wrapped.render().encode("utf-8")).decode("ascii")
        return f"{self.PREFIX}{encoded}"

    @classmethod
    def decrypt(cls, text: str) -> str:
        """Shifrlangan matnni asl holiga qaytaradi."""
        if not text.startswith(cls.PREFIX):
            raise ValueError("Matn EncryptDecorator bilan shifrlanmagan")
        return base64.b64decode(text[len(cls.PREFIX):]).decode("utf-8")


class UrgentDecorator(MessageDecorator):
    """Matnni katta harflarga o'tkazadi va 🔴 belgisini qo'shadi."""

    def render(self) -> str:
        return f"🔴 {self._wrapped.render().upper()}"
