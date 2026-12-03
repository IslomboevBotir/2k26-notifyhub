"""DECORATOR pattern: extra processing that can be wrapped around a message in any order.

Why this pattern here
---------------------
The assignment asks for optional add-ons (timestamp, signature, encryption, "urgent")
that can be combined freely. With boolean flags inside Notification (with_timestamp=True,
encrypt=True, ...) every new add-on would mean editing Notification, and the ORDER of the
add-ons could not be chosen. With Decorator every add-on is its own small class that
wraps another Message, so add-ons stack in any order and any number:

    SignatureDecorator(TimestampDecorator(PlainMessage("Class moved")))
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime
from typing import Dict, Type


class Message(ABC):
    """Component: anything that can produce the final text of a message."""

    @abstractmethod
    def get_text(self) -> str:
        ...


class PlainMessage(Message):
    """Concrete component: the bare text, without any add-ons."""

    def __init__(self, text: str) -> None:
        self._text = text

    def get_text(self) -> str:
        return self._text


class MessageDecorator(Message):
    """Base decorator: holds the wrapped message and by default passes it through."""

    addon_name = ""  # the name typed in the menu, e.g. "timestamp"

    def __init__(self, wrapped: Message) -> None:
        self._wrapped = wrapped

    def get_text(self) -> str:
        return self._wrapped.get_text()


class TimestampDecorator(MessageDecorator):
    """Appends the current date and time: 'text [07.11.2026 15:30]'."""

    addon_name = "timestamp"

    def get_text(self) -> str:
        stamp = datetime.now().strftime("%d.%m.%Y %H:%M")
        return f"{self._wrapped.get_text()} [{stamp}]"


class SignatureDecorator(MessageDecorator):
    """Appends a signature: 'text — NotifyHub'."""

    addon_name = "signature"

    def __init__(self, wrapped: Message, signature: str = "— NotifyHub") -> None:
        super().__init__(wrapped)
        self._signature = signature

    def get_text(self) -> str:
        return f"{self._wrapped.get_text()} {self._signature}"


_ALPHABETS = (
    "abcdefghijklmnopqrstuvwxyz",
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "абвгдежзийклмнопрстуфхцчшщъыьэюя",
    "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ",
)


def caesar(text: str, shift: int) -> str:
    """Caesar cipher: move every Latin or Cyrillic letter `shift` places inside its alphabet.

    Other characters (digits, spaces, emoji, punctuation) stay as they are.
    caesar(caesar(text, 3), -3) gives the original text back.
    """
    result = []
    for char in text:
        for alphabet in _ALPHABETS:
            index = alphabet.find(char)
            if index != -1:
                result.append(alphabet[(index + shift) % len(alphabet)])
                break
        else:
            result.append(char)
    return "".join(result)


class EncryptDecorator(MessageDecorator):
    """Encrypts the text with a Caesar cipher (a demonstration only - not real security)."""

    addon_name = "encrypt"

    def __init__(self, wrapped: Message, shift: int = 3) -> None:
        super().__init__(wrapped)
        self._shift = shift

    def get_text(self) -> str:
        return caesar(self._wrapped.get_text(), self._shift)


class UrgentDecorator(MessageDecorator):
    """Makes the text UPPERCASE and puts a red circle in front of it."""

    addon_name = "urgent"

    def get_text(self) -> str:
        return f"🔴 {self._wrapped.get_text().upper()}"


# Registry used by the Builder and the menu: add-on name -> decorator class.
ADDONS: Dict[str, Type[MessageDecorator]] = {
    cls.addon_name: cls
    for cls in (TimestampDecorator, SignatureDecorator, EncryptDecorator, UrgentDecorator)
}
